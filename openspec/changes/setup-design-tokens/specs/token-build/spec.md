## ADDED Requirements

### Requirement: 从 DTCG JSON 生成 CSS 变量
系统 SHALL 通过 Terrazzo 构建引擎读取 `tokens.json`，生成 `tokens.css` 文件。该文件将所有 DTCG 令牌编译为 CSS 自定义属性（`--` 前缀变量），命名遵循 `--{类型}-{路径}` 规则。

#### Scenario: 颜色令牌编译为 CSS 变量
- **WHEN** 执行 `npx tz build`
- **THEN** `tokens.css` 中每个颜色 DTCG 令牌对应一条 `--` 开头的 CSS 变量，如 `--color-background: #FEFBFF;`

#### Scenario: 非颜色令牌编译为 CSS 变量
- **WHEN** 执行 `npx tz build`
- **THEN** 排版令牌编译为 `--typescale-body-medium-font-size` 等多属性变量，间距令牌编译为 `--spacing-1: 4px;` 等

### Requirement: 多主题 CSS 选择器输出
系统 SHALL 通过 Terrazzo 的 `permutations` 机制，为 `tokens.css` 生成多组 CSS 选择器块：`:root` 默认块（亮色基准）、`html[data-theme='dark']` 暗色覆盖块、`@media (prefers-color-scheme: dark)` 系统暗色块。同一 DTCG 令牌在不同选择器块中输出对应模式的值。

#### Scenario: 三种选择器均生成
- **WHEN** 检查生成的 `tokens.css`
- **THEN** 文件中包含 `:root { }` 块（亮色值）、`html[data-theme="dark"] { }` 块（暗色值）和 `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { } }` 块（跟随系统暗色值）

#### Scenario: 不同模式下颜色值不同
- **WHEN** 比较 `--color-primary` 在 `:root` 块和 `html[data-theme="dark"]` 块中的值
- **THEN** 两个值不同（分别对应 M3 亮色方案和暗色方案的计算结果）

#### Scenario: 非主题令牌在所有块中值相同
- **WHEN** 检查 `--spacing-1` 在所有三个 CSS 选择器块中的值
- **THEN** 值相同（间距令牌没有主题修饰符）

### Requirement: 生成 TypeScript 类型定义
系统 SHALL 通过 Terrazzo 的 JS 插件生成 `tokens.ts`（或 `tokens.js` + `tokens.d.ts`），导出令牌的运行时解析器及完整的 TypeScript 类型定义，使消费包可在 Vue 组件中获得令牌键名的联合类型和自动补全。

#### Scenario: TS 文件中导出令牌解析器
- **WHEN** 检查生成的 `tokens.ts`
- **THEN** 包含 `resolver` 导出，可通过 `resolver.apply({ mode: 'light' })` 获取指定模式下的令牌值

#### Scenario: 消费方获得类型提示
- **WHEN** Vue 组件中 `import { resolver } from '@hubtab/design/tokens'`
- **THEN** `resolver.apply({ mode: ... })` 的 mode 参数获得 IDE 自动补全，列出 `light` 和 `dark`

### Requirement: 构建产物目录规范
系统 SHALL 将所有 Terrazzo 构建产物输出到 `packages/design/src/tokens/` 目录，该目录通过 `.gitignore` 排除版本控制。构建命令集成到 `@hubtab/design` 的 `package.json` 的 `scripts.build` 中。

#### Scenario: 构建产物不在版本控制中
- **WHEN** 执行 `npx tz build`
- **THEN** 生成的 `tokens.css` 和 `tokens.ts` 位于 `src/tokens/` 下，Git 状态不显示这些文件为未追踪

#### Scenario: 一键构建
- **WHEN** 运行 `pnpm --filter @hubtab/design build`
- **THEN** 先执行令牌生成脚本输出 `tokens.json`，再执行 `tz build` 输出产物
