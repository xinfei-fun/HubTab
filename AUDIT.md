# HubTab v1 上线审计报告

> 2026-05-31 全项目审计，留待后续修复。

---

## 一、严重问题（安全 / 数据完整性）

### 1. Worker 截图端点 SSRF

`worker/index.js:213` — `takeScreenshot(url, env.BROWSER)` 未经过 `assertSafeUrl()` 校验。`assertSafeUrl` 只在 `fetchTitle` 中调用，截图路径直接走 `page.goto(url)`，可传入内网地址。

**修复方向**：在 `fetch` handler 开头对所有 mode 统一执行 `assertSafeUrl(url)`。

### 2. Background 标签页可能丢失

`entrypoints/background.ts:55-65` — `browser.tabs.remove(tabIds)` 在 `db.transaction()` 之外。如果 IndexedDB 写入失败（配额满、损坏等），标签页仍会被关闭且数据未持久化。

**修复方向**：将 `tabs.remove` 移入 try/catch，仅在 DB 写入成功后执行。

### 3. seedDefaults 每次加载覆盖用户分类名

`composables/useCategories.ts:29-39` 的 `seedDefaults()` 使用 `bulkPut` 无条件写入默认值（默认/工作/个人/学习）。`App.vue:31` 在 `setup()` 中直接调用。用户如果改名，刷新即被覆盖。

**修复方向**：改为仅在 DB 无数据时写入（如用 `bulkAdd` + 捕获 ConstraintError），或在 `meta` 表中记录已初始化标记。

### 4. 缺少 Content Security Policy

`wxt.config.ts` 无 CSP 声明。MV3 扩展渲染外部来源的 tab 标题/URL/favicon，缺少 CSP 是安全硬性要求，商店审核可能被拒。

**修复方向**：manifest 中添加：
```
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```

---

## 二、高优先级

### 5. 包身份信息全是占位符

`package.json`：
- `"name": "wxt-vue-starter"` → 应为 `"hubtab"`
- `"version": "0.0.0"` → 应为 `"1.0.0"`
- `"description": "manifest.json description"` → 应写真实描述
- 缺少 `author`、`license`、`repository`

### 6. README 是 WXT 模板默认内容

无项目介绍、功能说明、安装步骤、开发指南。

### 7. 无 LICENSE 文件

### 8. 分享密码明文存储

`composables/useShare.ts:41-44` — passcode 原文存入 localStorage。`legal/functions/api/share.js:15` — passcode 原文存入 Cloudflare KV。

**修复方向**：localStorage 只存 `usePasscode: true/false` 标记，不存密码原文。KV 存储应 hash（SHA-256）后存储，验证时比对 hash。

### 9. 分享密码无暴力破解防护

`legal/functions/s/[code].js` POST handler 无尝试次数追踪和速率限制。4 位数字密码只有 10000 种组合。

**修复方向**：在 KV 中记录失败次数（短 TTL），超过阈值（如 5 次）后冷却一段时间。使用 timing-safe 比较。

### 10. DB 无迁移策略

`composables/useDb.ts` 只定义了 version(1)。未来改 schema 没有升级路径，用户数据会丢失。

**修复方向**：参照 Dexie 版本升级模式，后续每次 schema 变更增加 `this.version(N).stores({...}).upgrade(...)`。

### 11. 多处硬编码中文（破坏 i18n）

- `entrypoints/dashboard/main/head/ShareMenu.vue:10,14,19` — "导出全部标签"、"导入标签"、"生成分享链接"
- `entrypoints/dashboard/main/content/TabsCard.vue:30,33,38` — dropdown menu 三项同上
- `composables/useExportImport.ts` — 导出 HTML 文件内所有文案均为中文
- `composables/useCategories.ts:7-10` — 默认分类名硬编码中文

**修复方向**：全部改为 `t('key')` 并在 `locales/zh-CN.json` 和 `locales/en.json` 中补全对应 key。

### 12. "打开全部标签"按钮无点击处理

`TabsCard.vue:15-17` — `ExternalLink` 图标按钮只有 `@click.stop`，未绑定任何 handler。

**修复方向**：实现 `openAllTabs` 方法，调用 `browser.tabs.create` 批量打开组内所有标签。

### 13. CRUD 操作无错误处理

`composables/useTabGroups.ts` 的 `addGroup`、`toggleFavorite`、`removeGroup`、`removeTabFromGroup` 均无 try/catch。IndexedDB 写入失败会静默向上抛出。

**修复方向**：添加 try/catch 并在 UI 层给出用户反馈（toast 或内联错误提示）。

### 14. 首次加载空状态闪烁

`useLiveQuery` 初始值为空数组 `[]`。组件渲染时先看到空列表/零数据，liveQuery 首轮查询完成后数据才弹出。

**修复方向**：增加 `loading` 状态标识（如 `hasResolved` ref），首次 resolve 前显示骨架屏或 spinner。

### 15. 创建后无法更改分类

`TabGroup.categoryId` 仅在 background.ts 创建时设为 `'uncategorized'`，UI 中无任何修改入口。

**修复方向**：在 TabsCard dropdown menu 或 DetailPanel 中添加"移动到分类"操作，调用 `updateGroupCategory`。

---

## 三、中等优先级

### 16. 大量错误被静默吞没

涉及位置：
- `composables/useShare.ts` — catch 块 3 处（localStorage 写入、API 请求、clipboard）
- `composables/usePagePreview.ts` — catch 块 3 处
- `composables/useExportImport.ts` — catch 块 2 处
- `composables/useI18n.ts` — catch 块 2 处
- `worker/index.js` — 多处空 catch

**修复方向**：至少加 `console.error`。面向用户的错误（分享失败、导出失败）应显示 toast/提示。

### 17. Dexie liveQuery 订阅从不取消

`composables/useLiveQuery.ts` 调用 `observable.subscribe()` 但从不 `unsubscribe()`。单页应用中每个 composable 实例的订阅会随时间累积。

**修复方向**：使用 Vue 的 `effectScope` / `onScopeDispose` 在组件卸载时取消订阅。

### 18. Worker 错误响应也缓存 24h

`worker/index.js` 的 `respondJson` 对所有响应（包括错误）都设 `Cache-Control: public, max-age=86400`。上游临时故障会被缓存一整天。

**修复方向**：错误 / 4xx / 5xx 响应设 `max-age=0` 或不缓存。

### 19. Worker Range 请求无回退

`fetchTitle` 使用 `Range: bytes=0-131071` 获取页面头部提取 title。部分 CDN/CMS 不支持 HTML 的 Range 请求，会返回 4xx。

**修复方向**：Range 请求失败时回退到完整请求（不带 Range header）。

### 20. `__seed__` 生产环境未禁用

`composables/useSeed.ts:118` — `window.__seed__ = seedMockData` 无 `import.meta.env.DEV` 守卫。生产构建中用户可在控制台调用，清空数据。

**修复方向**：包裹 `if (import.meta.env.DEV)` 条件。

### 21. KV namespace ID 暴露

`legal/wrangler.toml:6` — `id = "559a754511004117b8ad62a204594b4f"` 提交在仓库中。

**修复方向**：移到 `.dev.vars` 或 gitignored 的配置文件中。

### 22. 无 lint / format 工具链

无 ESLint、Prettier、EditorConfig。建议添加基础配置。

### 23. 无 Node 版本锁定

无 `.nvmrc` 或 `.node-version`。

### 24. 无 CI/CD

无 GitHub Actions 或其他自动化。

### 25. Overview 饼图只展示硬编码的 4 个分类

`OverviewPanel.vue` 中分类分布图只写了"工作/个人/学习/默认"四个 case，用户自定义分类不显示在饼图中。

**修复方向**：改为遍历 `categories` 动态生成数据，而非硬编码四种分类。

### 26. 导入导出在特殊字符上有 bug

`useExportImport.ts` 用 ` | ` 分隔 URL 和标题。如果 URL 含 `|` 或标题含 `|`，解析会出错。导出 HTML 也有反向问题（重新导入时解析失败）。

**修复方向**：考虑使用 JSON 作为导出格式，或使用更可靠的分隔符（如 tab `\t`）。

### 27. 软删除记录永不清理

`deletedAt` 设置后无清理机制，数据库无限增长。无"回收站"UI，用户无法恢复或永久删除。

**修复方向**：定期清理超过 N 天的软删除记录，或用户手动"清空回收站"。

### 28. pendingChanges / meta 表未使用

`useDb.ts` 定义了 `pendingChanges` 和 `meta` 两张表，但代码中从未读写。`SyncStatus` 组件已实现但未挂载。

**修复方向**：要么实现同步功能，要么移除以减少包体积。

### 29. ImportDialog 过大

`ImportDialog.vue` 超过 22KB、600+ 行，包含了解析、验证、进度、UI 渲染等多种职责。可后续拆分为更小的组件。

---

## 四、低优先级（后续迭代）

- 无首次使用引导 / onboarding
- `content.ts` 是死代码（仅在 `*://*.google.com/*` 打 log）
- 无右键菜单集成（保存当前页到 HubTab）
- 无单标签保存（只能一键保存窗口全部标签）
- `SyncStatus` / `UserBlock` 组件已实现但未在 App.vue 中使用
- 无拖拽排序（分类、标签组、标签）
- 无撤销删除（软删除已标记但 UI 无"回收站"）
- 无深色模式
- sidebar 无折叠 / 响应式适配
- 保存时无重复检测（同一 URL 多次保存无提示）
- 无批量操作（多选删除、多选导出）
- 无浏览器书签/历史导入
- 无自动清理（N 天前的组自动删除）

---

## 五、上架准备清单

### Chrome Web Store
- 128×128 商店图标
- 至少 1 张截图（1280×800 或 640×400）
- 扩展短描述 + 详细描述
- 隐私政策 URL（已有）
- 分类选择（建议 Productivity）
- 开发者账号（$5 一次性注册费）

### Firefox Add-ons
- 扩展图标
- 截图
- 描述文案
- 隐私政策 URL

### 文档
- 中文 README（功能介绍、安装、使用方式）
- LICENSE 文件（建议 MIT）
- package.json 补充 author / description / version

### 后端
- Worker 速率限制
- 确认 Cloudflare Puppeteer 免费额度
- Worker 监控和告警

---

## 建议修复顺序

1. **安全 + 数据完整性**：问题 1、2、3、4（SSRF、标签丢失、分类覆盖、CSP）
2. **上架门槛**：问题 5、6、7、8（package.json、README、LICENSE、密码哈希）
3. **功能完整性**：问题 11、12、15（i18n 硬编码、打开全部、分类修改）
4. **质量加固**：问题 13、16、18、20（错误处理、缓存、__seed__）
5. **后续迭代**：问题 17、19、21-29 以及第四部分低优先级特性
