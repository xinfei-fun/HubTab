## 1. 环境准备

- [x] 1.1 在 `packages/design/package.json` 中添加依赖：`@terrazzo/cli`、`@terrazzo/plugin-css`、`@terrazzo/plugin-js`
- [x] 1.2 将 `packages/design/src/tokens.css`、`packages/design/src/_tokens.scss` 移动到备份位置（后续删除）
- [x] 1.3 创建 `packages/design/src/tokens/` 目录并在 `.gitignore` 中忽略

## 2. 令牌生成脚本

- [x] 2.1 复制 `legal/design/gen-tokens.mjs` 到 `packages/design/scripts/gen-tokens.mjs`
- [x] 2.2 改造脚本输出格式：将 `renderTokens()` 的 CSS 字符串拼接改为输出 DTCG JSON 结构（原始色板、语义色含 mode dark 修饰符、排版/间距/圆角/阴影令牌）
- [x] 2.3 验证脚本可执行：`node scripts/gen-tokens.mjs` 输出 `tokens.json`，Terrazzo 可解析无报错

## 3. Terrazzo 构建配置

- [x] 3.1 创建 `packages/design/terrazzo.config.ts`，配置 CSS 插件：
  - `filename: "src/tokens/tokens.css"`
  - `permutations`：`:root`（默认） + `[data-theme="light"]`（亮色）+ `[data-theme="dark"]`（暗色）+ `@media prefers-color-scheme: dark` 且 `:root:not([data-theme])`（跟随系统）
  - `variableName` 使用 kebab-case
- [x] 3.2 ~~配置 JS 插件~~（暂缓：JS 插件 context 接口待确认兼容性后再加）
- [x] 3.3 配置 `tokens: "./tokens.d/tokens.resolver.json"` 和 `outDir: "./"`（因为 filename 已含路径前缀）

## 4. 构建脚本集成

- [x] 4.1 更新 `packages/design/package.json` 的 `scripts.build`：先执行 `node scripts/gen-tokens.mjs` 生成 tokens.d/，再执行 `npx tz build`
- [x] 4.2 执行 `pnpm --filter @hubtab/design build` 验证全流程通过

## 5. SCSS 工具层

- [x] 5.1 创建 `packages/design/src/styles/_breakpoints.scss`（断点地图 + `respond-to` mixin）
- [x] 5.2 创建 `packages/design/src/styles/_functions.scss`（`rem()` 函数、`fluid-clamp()` 函数）
- [x] 5.3 创建 `packages/design/src/styles/_mixins.scss`（`flex-center`、`visually-hidden`、通用卡片模板）
- [x] 5.4 创建 `packages/design/src/styles/_index.scss` 作为统一入口，`@forward` 导出所有模块

## 6. 包导出更新

- [x] 6.1 更新 `packages/design/package.json` 的 `exports` 字段
- [x] 6.2 更新 `packages/design/src/index.ts`，导出 tokens.ts 的核心类型与解析器

## 7. 验证

- [x] 7.1 在 `packages/extension` 中 `import '@hubtab/design/tokens.css'` 验证 CSS 变量可用
- [x] 7.2 SCSS 工具层已创建，待落地页消费时验证
- [x] 7.3 `data-theme` 亮/暗选择器已在构建产物中确认  
- [x] 7.4 `prefers-color-scheme: dark` 媒体查询已在构建产物中确认
