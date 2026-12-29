# HubTab

HubTab 是一个面向重度浏览器用户的标签页收纳扩展。它把当前窗口中散落的网页一键保存为结构化标签组，支持分类、收藏、搜索、预览、导入导出、分享和原生标签组恢复，让浏览器从“临时堆积区”变成可检索、可整理、可交接的知识工作台。

![HubTab Dashboard](legal/images/dashboard.png)

## 项目亮点

- **一键收纳当前窗口**：点击扩展图标后，HubTab 会收集当前窗口可保存的网页，写入本地 IndexedDB，并关闭原始标签页，最后打开或聚焦固定的 Dashboard。
- **保留原生标签组语义**：收纳时记录 Chrome / Edge 的原生标签组标题、颜色、折叠状态和顺序；恢复时尽量还原浏览器原生分组。
- **Dashboard 而不是 popup**：主界面是 WXT unlisted page，输出为 `/dashboard.html`，更适合承载长期整理、搜索、预览和批量操作。
- **本地优先的数据模型**：标签组、标签、分类和待同步变更都以 Dexie.js 管理，默认数据留在浏览器本地。
- **实时响应的数据流**：Dexie `liveQuery` 被封装成 Vue `shallowRef`，组件直接消费 composable，IndexedDB 变化会自动刷新 UI。
- **可视化管理能力**：概览页展示总量、本周新增、Top Sites、分类分布和周趋势，帮助用户理解自己的标签使用结构。
- **丰富的输入输出**：支持 HTML 导出、文本导入、追加到现有组、自动补全标题、全量或单组分享链接。
- **产品级视觉系统**：仓库包含 `@hubtab/design` 设计令牌包、`@hubtab/ui` 组件库起点、Chrome Web Store 素材与帮助/隐私页面。

## 仓库结构

```text
HubTab/
├── packages/
│   ├── extension/              # WXT + Vue 3 浏览器扩展主体
│   │   ├── entrypoints/
│   │   │   ├── background.ts   # Service Worker：安装、点击收纳、Dashboard 打开逻辑
│   │   │   └── dashboard/      # 主 UI，构建输出为 /dashboard.html
│   │   ├── components/         # 跨 Dashboard 使用的业务组件
│   │   ├── composables/        # 数据、搜索、导入导出、分享、预览等核心逻辑
│   │   ├── locales/            # Vue i18n 文案
│   │   ├── public/             # 扩展图标与浏览器商店本地化资源
│   │   └── store-assets/       # Chrome Web Store 截图、宣传图和上架文案
│   ├── design/                 # 设计令牌流水线：M3 参考 -> 项目 token -> CSS 变量
│   └── ui/                     # HubTab 产品组件库起点
├── worker/                     # Cloudflare Worker：页面标题、OG 信息、截图预览服务
├── legal/                      # 帮助中心、隐私政策、分享页函数与营销图片
├── openspec/                   # 需求/spec 变更记录
└── README.md
```

## 技术栈

| 层级 | 选型 |
|------|------|
| 扩展框架 | WXT 0.20 |
| 前端框架 | Vue 3 + Composition API + `<script setup>` |
| 类型系统 | TypeScript |
| 样式 | SCSS + `@csstools/normalize.css` |
| 数据库 | Dexie.js / IndexedDB |
| 无头组件 | Reka UI |
| 图标 | `@lucide/vue` |
| 工具组合 | `@vueuse/core` |
| 国际化 | `vue-i18n` |
| 设计令牌 | `@hubtab/design` + Terrazzo + Material Color Utilities |
| 后端辅助 | Cloudflare Worker + Cloudflare Puppeteer |
| 包管理 | pnpm workspace |

## 核心架构

```text
浏览器 Action
  ↓
entrypoints/background.ts
  ├─ 查询当前窗口标签
  ├─ 过滤内部页、扩展页、文件页等不可收纳 URL
  ├─ 读取浏览器原生 tabGroups 元数据
  ├─ 事务写入 IndexedDB：tabGroups + tabs
  ├─ 关闭已收纳标签
  └─ 打开或聚焦 pinned Dashboard

IndexedDB / Dexie
  ↓ liveQuery
composables 模块级单例
  ├─ useTabGroups()
  ├─ useTabs()
  ├─ useCategories()
  ├─ useExportImport()
  ├─ useShare()
  └─ usePagePreview()
  ↓
Vue Dashboard
  ├─ 侧栏导航 / 分类
  ├─ 顶部搜索 / 导入导出 / 分享 / 语言切换
  ├─ 概览统计
  ├─ 标签组列表
  └─ 详情预览面板
```

### 入口与页面映射

WXT 使用约定式入口：

- `packages/extension/entrypoints/background.ts` 是扩展 Service Worker。
- `packages/extension/entrypoints/dashboard/index.html` 是未列出的 Dashboard 页面。
- Dashboard 构建输出是 `/dashboard.html`，不是 `/dashboard/index.html`。
- `wxt.config.ts` 中 `manifest.action = {}`，没有默认 popup，因此 `browser.action.onClicked` 能正常触发。

Background 中使用：

```ts
browser.runtime.getURL('/dashboard.html')
```

这是项目里非常重要的 URL 约定，改动时需要同步检查 background 逻辑。

## Dashboard 组件树

```text
dashboard/App.vue
├── aside/
│   ├── Sidebar.vue
│   └── components/
│       ├── LogoBar.vue
│       ├── WorkspaceDialog.vue
│       ├── WorkspaceMenu.vue
│       └── DeleteWorkspaceDialog.vue
└── main/
    ├── head/
    │   ├── TopBar.vue          # 动态标题、搜索、左右栏开关与同步入口
    │   ├── components/
    │   │   ├── SearchBox.vue   # Reka Combobox，支持 Command/Ctrl + K
    │   │   └── SyncStatus.vue  # 云同步占位
    │   ├── ShareMenu.vue       # 保留，顶栏未挂载
    │   └── LocaleSwitcher.vue  # 保留，顶栏未挂载
    ├── content/
    │   ├── OverviewPanel.vue   # 统计、Top Sites、分类分布、周趋势
    │   ├── TabList.vue         # 标签组列表容器
    │   ├── TabsCard.vue        # 单组卡片：展开、收藏、恢复、移动、分享、删除
    │   ├── DetailPanel.vue     # 详情页：标签列表、OG/截图预览、原生分组徽标
    │   └── EmptyListState.vue
    └── footer/
        └── Footer.vue

全局弹层：
├── components/ShareDialog.vue
└── components/ImportDialog.vue
```

## 数据模型

Dexie schema 定义在 `packages/extension/composables/useDb.ts`。

| 表 | 说明 | 关键索引 |
|----|------|----------|
| `tabGroups` | 一次收纳形成的标签组 | `id, categoryId, isFavorite, createdAt, deletedAt` |
| `tabs` | 具体网页条目 | `id, groupId, categoryId, title, domain, createdAt, deletedAt` |
| `categories` | 用户分类 | `id, sortOrder, deletedAt` |
| `pendingChanges` | 预留的变更队列 | `id, entityType, createdAt` |
| `meta` | 元信息 | `key` |

核心类型在 `packages/extension/types/index.ts`：

- `TabGroup`：保存分类、收藏状态、来源浏览器、标签顺序和软删除时间。
- `Tab`：保存标题、URL、domain、favicon、排序，以及浏览器原生标签组元数据。
- `Category`：保存分类名称、国际化 key、图标和排序。
- `PendingChange`：为未来同步或离线队列保留的数据结构。

项目目前采用软删除策略：删除组或标签时写入 `deletedAt`，查询层统一过滤。

## 关键能力

### 1. 收纳与恢复

`background.ts` 在点击扩展图标时执行收纳：

1. 查询当前窗口所有标签。
2. 排除浏览器内部页、扩展页、文件页、Dashboard 自身等不可收纳 URL。
3. 读取原生 `browser.tabGroups` 信息。
4. 用 Dexie transaction 一次性写入标签组和标签。
5. 关闭已经收纳的标签页。
6. 打开或聚焦固定的 Dashboard。

恢复逻辑在 `useTabGroups().openGroupAsNative()`：

- 如果浏览器支持 `browser.tabGroups`，按保存的 `browserGroupId` 连续段恢复原生分组。
- 尽量还原分组标题、颜色和折叠状态。
- 如果浏览器不支持原生分组，则退化为逐个打开标签页。

### 2. 搜索

`SearchBox.vue` 使用 Reka UI 的 Combobox。

- 搜索范围：全部空间。
- 搜索字段：标题和 URL。
- 快捷键：macOS 为 `⌘K`，其他平台为 `Ctrl+K`。
- 选择结果后新标签页打开对应 URL。

### 3. 概览分析

`OverviewPanel.vue` 基于本地标签数据计算：

- 总收纳标签数。
- 本周新增数量。
- Top 5 域名。
- 分类分布 donut chart。
- 近 7 天收纳趋势柱状图。

这些图表没有引入额外可视化库，使用 Vue computed + SVG / CSS 即可完成，保持扩展体积轻。

### 4. 页面预览

`usePagePreview.ts` 会通过 Cloudflare Worker 拉取页面信息：

1. 优先请求 HTML headers / body 片段并解析 OG、Twitter Card 和 `<title>`。
2. 如果没有可用 OG 信息，再请求截图模式。
3. 前端维护 OG 和截图缓存，避免重复请求。

Worker 侧会做 URL 安全检查，拒绝 localhost、内网 IP、`.local`、非 http/https 协议等地址，降低 SSRF 风险。

### 5. 导入与导出

`useExportImport.ts` 支持两种导入模式：

- **新建标签组**：空行分组，`#` 开头作为可读标题行忽略。
- **追加到现有组**：把解析出的所有链接追加到指定组末尾。

导入文本格式：

```text
# 工作资料
https://example.com | Example Title
https://github.com | GitHub

# 学习资料
https://developer.mozilla.org | MDN
```

导出会生成一个自包含 HTML 文件：

- Browse 视图：按分类和组展示可点击链接。
- Text 视图：提供可复制、可再次导入 HubTab 的纯文本。
- favicon 带降级策略，优先使用原始图标，失败后使用 Google favicon 服务，再失败回到内置占位。

### 6. 分享

`useShare.ts` 支持全量或单组分享：

- 分享 payload 会发送到 `https://hubtab.hubgpt.cc/api/share`。
- 可设置 4 位数字访问码。
- 分享链接在本地按组缓存，避免重复生成。
- 隐私政策中约定分享链接 30 天后过期。

## 设计系统与视觉能力

HubTab 不只是一个功能 demo，仓库里已经拆出了产品设计基础设施。

```text
packages/design/
├── ref/                  # Material 3 参考产物
├── spec/                 # 项目设计规范和 token 源
│   ├── spec.md
│   ├── spec.html
│   └── tokens.scss
├── token.d/              # 生成给 Terrazzo 的 DTCG YAML
├── utils/_helper.scss    # SCSS authoring helper
└── dist/tokens.css       # 应用消费的 CSS 变量
```

设计令牌流水线：

```text
Material 3 reference
  ↓
人工校准的 spec/tokens.scss
  ↓
DTCG YAML
  ↓
Terrazzo
  ↓
--hub-* CSS variables / JS vars / SCSS helpers
```

组件侧推荐使用 `@hubtab/design` 暴露的 CSS 变量和 SCSS helper，而不是把颜色、圆角、字号散落在组件里。`packages/ui` 是未来产品组件库的起点，公共 API 只暴露 HubTab 自己的组件和类型，复杂交互可以在内部使用 Reka UI。

当前 Dashboard 的视觉策略：

- 系统字体栈，兼顾中英文和扩展环境稳定性。
- 蓝色作为核心操作色，配合低饱和背景与细边框，适合长时间整理类工具。
- 侧栏、顶部搜索、列表、详情面板采用工作台布局，优先信息密度和重复操作效率。
- 所有主要动作使用图标按钮或 icon + text，降低界面噪音。
- Reka UI portal 内容使用非 scoped `<style lang="scss">`，保证 Dropdown、Select、Combobox、Dialog 传送到 `<body>` 后样式仍生效。

## 国际化

扩展使用 `vue-i18n`，当前支持：

- `zh-CN`
- `en`

语言偏好保存在 `localStorage` 的 `hubtab-locale`。分类默认数据使用 `nameKey`，因此「默认 / 工作 / 个人 / 学习」等分类名称会跟随语言切换。

浏览器扩展商店本地化资源位于：

```text
packages/extension/public/_locales/
```

Dashboard 内部文案位于：

```text
packages/extension/locales/
```

## 开发

### 环境要求

- Node.js
- pnpm
- Chrome / Edge / Firefox 中至少一个浏览器

安装依赖：

```bash
pnpm install
```

### 常用命令

| 任务 | 命令 |
|------|------|
| Chrome 开发 | `pnpm dev` |
| Firefox 开发 | `pnpm dev:firefox` |
| Chrome 构建 | `pnpm build` |
| Firefox 构建 | `pnpm build:firefox` |
| Chrome 打包 zip | `pnpm --filter @hubtab/extension zip` |
| Firefox 打包 zip | `pnpm --filter @hubtab/extension zip:firefox` |
| 类型检查 | `pnpm compile` |
| 设计令牌完整流水线 | `pnpm --filter @hubtab/design all` |
| UI 包类型检查 | `pnpm --filter @hubtab/ui compile` |
| UI 包构建 | `pnpm --filter @hubtab/ui build` |

### 开发假数据

Dashboard 会引入 `useSeed`。开发时打开 Dashboard 的 DevTools，在控制台执行：

```js
__seed__()
```

它会写入 5 组示例标签，覆盖工作、个人、学习分类，并带真实网站 favicon。重复执行不会重复写入：如果 `tabGroups` 表已经有数据，会直接跳过。

## 隐私与网络边界

HubTab 默认本地优先，标签页数据存储在浏览器 IndexedDB。

会发生网络请求的场景：

| 场景 | 触发方式 | 目的 |
|------|----------|------|
| 页面预览 | 用户查看详情面板 | 获取 OG 信息、标题或截图 |
| 标题补全 | 用户在导入弹窗点击补全标题 | 根据 URL 获取页面标题 |
| 分享链接 | 用户主动生成分享链接 | 创建可访问的分享页 |
| 反馈 | 用户主动提交反馈 | 收集问题描述与基础诊断信息 |

帮助中心与隐私政策页面在 `legal/` 下维护，其中 `legal/privacy.html` 说明了本地存储、分享、预览、反馈等数据处理边界。

## 浏览器权限

`packages/extension/wxt.config.ts` 当前声明：

```ts
permissions: ['tabs', 'tabGroups']
```

- `tabs`：读取当前窗口标签、创建和关闭标签页。
- `tabGroups`：读取和恢复浏览器原生标签组元数据。

## 维护注意事项

- CSS reset 使用 `@csstools/normalize.css`，在 `style.css` 中直接 `@import`，不要使用 Vite 不支持的 `~` 前缀。
- 图标库是 `@lucide/vue`，不是 `lucide-vue-next`。
- Sass 使用 Dart Sass 包 `sass`，不要引入 `node-sass`。
- Reka UI 的 Portal 内容不要写在 scoped 样式里，否则 Select、Combobox、Dropdown、Dialog 的浮层样式不会命中。
- Dashboard 是 `/dashboard.html`，改入口路径时必须同步 background。
- 删除 popup 后才会触发 `browser.action.onClicked`；不要无意中重新添加默认 popup。
- 当前代码以 Dashboard 和 background 为主，仓库中没有启用 content script。

## 相关文档

- `AGENTS.md`：给智能代理和协作者看的项目约定。
- `packages/design/README.md`：设计令牌包说明。
- `packages/ui/README.md`：组件库包说明。
- `legal/help.html`：用户帮助中心。
- `legal/privacy.html`：隐私政策。
- `openspec/`：需求变更、设计记录和规格文档。
