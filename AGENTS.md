# HubTab — 浏览器扩展 (WXT + Vue 3)

标签页收纳扩展：一键把当前窗口标签存成结构化标签组（IndexedDB），Dashboard 里分类、搜索、预览、导入导出、分享、恢复原生标签组。**所有文档与提交/规格产物用简体中文。**

## 仓库结构（pnpm workspace）

- `packages/extension/` — WXT + Vue 3 扩展主体，**绝大多数改动在这里**（所有路径都相对这个目录，不在仓库根）。
- `packages/design/` — 设计令牌流水线（M3 参考 → `spec/tokens.scss` → DTCG YAML → Terrazzo → `dist/tokens.css`）。
- `packages/ui/` — 产品组件库起点，目前仅一个 `HubButton` 样板。
- `worker/` — Cloudflare Worker：拉取标题 / OG / 截图预览，内含 SSRF 防护（拒绝 localhost、内网 IP、`.local`、非 http(s)）。
- `legal/` — Cloudflare Pages：帮助 / 隐私页 + 分享 API（`functions/api/share.js`、`functions/s/[code].js`，KV `HUBTAB_SHARES`）。
- `openspec/` — 需求/spec 变更记录（schema: spec-driven）。

## 命令

| 任务 | 命令 |
|------|------|
| 开发（Chrome） | `pnpm dev` |
| 开发（Firefox） | `pnpm dev:firefox` |
| 构建 / 打包 zip | `pnpm build` / `pnpm zip` |
| 类型检查（唯一校验） | `pnpm compile`（= `pnpm --filter @hubtab/extension compile`，即 `vue-tsc --noEmit`） |
| 设计令牌完整流水线 | `pnpm --filter @hubtab/design all` |
| UI 包类型检查 / 构建 | `pnpm --filter @hubtab/ui compile` / `build` |

- **没有测试、lint、formatter**：改动后跑 `pnpm compile`，交互行为靠 `pnpm dev` 手动验证。
- 根 `package.json` 的 `design:tokens` 脚本指向不存在的 `packages/legal/public/design/…`，**已失效**；改令牌请用 `pnpm --filter @hubtab/design all`。
- `pnpm install` 的 postinstall 会自动 `wxt prepare`，生成 `packages/extension/.wxt/`（含 tsconfig 与类型）；`pnpm compile` 依赖它。

## WXT 入口与易踩坑

- `packages/extension/entrypoints/background.ts` — Service Worker：监听 `action.onClicked`，收纳当前窗口标签、写 Dexie、关原标签、聚焦/新建固定 Dashboard。
- `packages/extension/entrypoints/dashboard/` — 未列出页面（非 popup），主 UI。
- **构建输出是 `/dashboard.html`，不是 `/dashboard/index.html`**。background 里用 `browser.runtime.getURL('/dashboard.html')`；改入口路径必须同步这里。
- `wxt.config.ts` 里 `manifest.action = {}` 去掉了默认 popup，`browser.action.onClicked` 才会触发。**不要无意中加回 popup**。
- 目前**没有启用 content script**（`entrypoints/` 下只有 background 和 dashboard）。
- `@/` 别名解析到 `packages/extension/` 根（由 `.wxt/tsconfig.json` 定义），如 `@/composables/useDb`；组件用相对路径 default import。

## 技术栈差异点（与默认约定不同，容易装错/写错）

- 样式：SCSS，Dart Sass 包名 **`sass`**（不是 `node-sass`）。
- CSS 重置：`@csstools/normalize.css`，在 `style.css` 里直接 `@import`，**不要加 `~` 前缀**（Vite 不支持）。
- 图标：**`@lucide/vue`**（不是 `lucide-vue-next`）。
- 无头 UI：`reka-ui`；`vue-i18n`；`@vueuse/core`（`useMagicKeys`）。
- 组件统一 `<script setup>` + `defineOptions({ name })`。
- **Reka UI portal 样式陷阱**：`SelectPortal` / `ComboboxPortal` / Dialog 内容传送到 `<body>`，scoped CSS 命中不了。浮层样式必须放在独立的**非 scoped** `<style lang="scss">` 块里。

## 数据层

- Dexie.js / IndexedDB，schema 在 `packages/extension/composables/useDb.ts`；表：`tabGroups` / `tabs` / `categories` / `pendingChanges` / `meta`。
- 采用**软删除**：写 `deletedAt`，查询层统一过滤。
- 数据流：composable 模块级单例 → `useLiveQuery`（Dexie `liveQuery` → `shallowRef`）自动刷新 → 组件直接 import。
- 核心类型在 `packages/extension/types/index.ts`。
- 主要 composable：`useTabGroups`、`useTabs`、`useCategories`、`useFavoriteLinks`、`useExportImport`、`useShare`、`usePagePreview`、`useBrowser`、`useI18n`、`useSeed`。

## 设计令牌与组件库

- 改令牌只改 `packages/design/spec/tokens.scss`；**不要手改** `packages/design/token.d/*.yaml` 或 `dist/tokens.css`（生成物）。
- 应用只消费 `@hubtab/design/tokens.css`（`main.ts` 已 import）；组件 SCSS 可用 `@use "@hubtab/design/utils/helper"`。
- `@hubtab/ui` 是产品组件库，不维护第二套 token；公共 API 只暴露 HubTab 自己的组件/类型，内部才用 `reka-ui`。

## 国际化

- `vue-i18n`，支持 `zh-CN` / `en`；语言存 `localStorage['hubtab-locale']`。
- Dashboard 文案：`packages/extension/locales/{zh-CN,en}.json`；扩展商店本地化：`packages/extension/public/_locales/`。

## 开发假数据

Dashboard 的 DevTools 控制台执行 `__seed__()`：写入 5 组示例标签（覆盖工作/个人/学习）。`tabGroups` 表非空时跳过，不会重复写。

## 网络边界

默认本地优先。会发网络请求的只有：页面预览（Worker `worker.hubtab.hubgpt.cc`）、标题补全、分享（`https://hubtab.hubgpt.cc/api/share`）、反馈。
