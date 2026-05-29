# HubTab — 浏览器扩展 (WXT + Vue 3)

## 命令速查

| 任务 | 命令 |
|------|------|
| 开发（Chrome） | `pnpm dev` |
| 开发（Firefox） | `pnpm dev:firefox` |
| 构建 | `pnpm build` |
| 构建（Firefox） | `pnpm build:firefox` |
| 类型检查 | `pnpm compile` |
| 包管理 | `pnpm` |

## 架构

### 入口点（WXT 基于约定的路由）

- `entrypoints/background.ts` — Service Worker。监听 `action.onClicked` → 在**固定标签页**中打开 dashboard。
- `entrypoints/content.ts` — 内容脚本，运行在 `*://*.google.com/*`。
- `entrypoints/dashboard/` — **未列出的页面**（非 popup）。主 UI。构建输出：`/dashboard.html`。

### URL 映射（容易踩坑）

`entrypoints/dashboard/index.html` 构建输出为 `/dashboard.html`（**不是** `/dashboard/index.html`）。
background 中引用：`browser.runtime.getURL('/dashboard.html')`

### popup 已删除 — onClicked 行为

没有 popup 入口点。`wxt.config.ts` 中 `manifest: { action: {} }` 去掉了默认 popup，使得 `browser.action.onClicked` 在 background 中能够触发。

## 技术栈

- **框架**：WXT ^0.20 + Vue 3（Composition API，`<script setup>`）
- **样式**：SCSS（Dart Sass，包名为 `sass`，**不是** `node-sass`）
- **CSS 重置**：`@csstools/normalize.css` — 在 `style.css` 中引入，**不要**加 `~` 前缀。Vite 不支持 `~` 语法。
- **图标**：`@lucide/vue`（**不是** `lucide-vue-next`）
- **UI 原语**：`reka-ui`（无头 UI 库，v2.9+）
- **工具函数**：`@vueuse/core`（键盘快捷键用 `useMagicKeys`）
- **字体**：系统字体栈（`-apple-system, ..., "Microsoft YaHei", ...`）。没有自定义 web 字体。

## Reka UI portal 样式陷阱

Reka UI 的 `SelectPortal` / `ComboboxPortal` 将内容传送到 `<body>`。**Scoped CSS 不会作用到传送后的内容上**。必须将 portal 相关样式放在独立的 `<style lang="scss">` 块中（不带 `scoped`）。

## 组件树

```
dashboard/App.vue
├── aside/
│   ├── LogoBar.vue       （logo + 应用名）
│   ├── QuickNav.vue      （总揽 / 最近收纳 / 收藏）
│   ├── CategoryList.vue   （分组：全部/工作/个人/学习 — 动态渲染）
│   └── UserBlock.vue     （登录态 / 用户菜单）
└── main/
    ├── head/
    │   ├── SearchBox.vue   （Select + Combobox 搜索栏，⌘K 快捷键）
    │   └── SyncStatus.vue  （同步云朵图标 + 分享）
    ├── content/
    │   ├── OverviewPanel.vue（统计、分组分布、趋势图、标签健康）
    │   ├── TabList.vue      （标签组列表 — v-for displayedGroups）
    │   ├── TabsCard.vue     （单个标签组卡片，点击选中 → DetailPanel）
    │   └── DetailPanel.vue  （选中组的详情：标签列表 + 预览）
    └── footer/
        └── Footer.vue
```

## 数据层

- **数据库**：Dexie.js (IndexedDB)，Schema 在 `composables/useDb.ts`
- **类型**：`types/index.ts` — TabGroup、Tab、Category、PendingChange
- **数据流**：Composables 模块级单例 → 共享 shallowRef → `liveQuery` 自动同步 IDB → Vue 组件直接 import

### Composable

| 文件 | 职责 |
|------|------|
| `composables/useDb.ts` | Dexie 实例 + 表定义 |
| `composables/useLiveQuery.ts` | Dexie `liveQuery` → Vue `shallowRef` 封装 |
| `composables/useTabGroups.ts` | 标签组 CRUD、activeNav、selectedGroupId、统计计数 |
| `composables/useTabs.ts` | 标签 CRUD、getTabsByGroup、searchTabs |
| `composables/useCategories.ts` | 分组 CRUD、默认种子（工作/个人/学习） |
| `composables/useSeed.ts` | 开发用假数据——暴露 `window.__seed__()` |

### 开发时填充假数据

打开 Dashboard → F12 控制台 → 输入 `__seed__()` 回车。塞入 5 组标签（work x2、personal x2、study x1），含 24 个真实网站 favicon。

重复调用不会重复写入（检测 `tabGroups` 表非空则跳过）。

## Vue SFC 中的 SCSS

使用 `<style scoped lang="scss">` 实现模板作用域样式。支持嵌套。

## 约定

- 所有组件使用 `<script setup>`（非 Options API）
- 组件名通过 `defineOptions({ name: '...' })` 声明
- 组件通过相对路径 default import 引入
- 目前为静态 mock 数据，无状态管理 / 路由
