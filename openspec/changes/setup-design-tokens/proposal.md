## Why

当前 `@hubtab/design` 包中存有两套互不统一的令牌系统：手写的 `--hub-*` 变量（品牌色 `#1372FD`）和 `legal/design/` 中基于 M3 生成的 `--md-sys-*` 变量（种子色 `#0044A0`）。两者色值不一致、维护手工、无法生成 TypeScript 类型，且扩展中已使用 `--hub-*` 令牌需要迁移到规范化的 M3 体系。本项目正从单包重构为大仓，需在其基础上建立统一、可自动化生成、多包共享的设计令牌系统，为后续落地页网站 (`packages/website`) 提供设计基础。

## What Changes

- 将 `legal/design/gen-tokens.mjs` **复制**到 `packages/design/scripts/`，改造其输出格式从 CSS 字符串改为 DTCG JSON
- 引入 Terrazzo 作为令牌构建引擎，从 DTCG JSON 生成 CSS 变量与 TypeScript 类型
- 以 `legal/design/` 的 M3 规范为唯一权威来源（种子色 `#0044A0`），废弃 `--hub-*` 手写令牌
- 亮/暗双主题通过 CSS 级联（`:root` / `[data-theme="dark"]` / `prefers-color-scheme`）自动切换
- 新增 SCSS 工具层（`src/styles/`）供组件层使用，包含断点、mixins、函数等
- `@hubtab/design` 包统一导出 `tokens.css`、`tokens.ts` 和 SCSS 工具，供 `extension` 与 `website` 两方消费
- **BREAKING**: 扩展中所有 `--hub-*` 变量引用需迁移到 M3 令牌命名体系

## Capabilities

### New Capabilities

- `token-generation`: 从种子色 `#0044A0` 通过 M3 算法自动生成 DTCG 格式的完整设计令牌 JSON（包含色板、排版、间距、圆角、阴影），支持亮/暗双主题修饰符
- `token-build`: 基于 Terrazzo 构建引擎，从 DTCG JSON 一键生成 CSS 变量文件（含三态主题选择器）与 TypeScript 类型定义，供所有消费包引用
- `theme-cascade`: 亮色/暗色/跟随系统三态主题切换，纯 CSS 级联实现，Vue 端仅需设置 `data-theme` 属性，零 JS 开销
- `scss-toolkit`: SCSS 工具函数层，包含响应式断点 mixin、单位换算函数及通用组件样式模板，供 Vue SFC 的 `<style lang="scss">` 使用

### Modified Capabilities

无需修改现有 capability。本变更建立的是新基础设施，扩展迁移在后续变更中进行。

## Impact

- **新增文件**：`packages/design/scripts/gen-tokens.mjs`（从 `legal/design/` 复制并改造输出格式）、`packages/design/tokens.json`（DTCG 令牌定义）、`packages/design/terrazzo.config.ts`（Terrazzo 构建配置）、`packages/design/src/styles/`（SCSS 工具层）
- **修改文件**：`packages/design/package.json`（新增依赖 `@terrazzo/cli`、`@terrazzo/plugin-css`、`@terrazzo/plugin-js`，更新 exports 映射）
- **删除文件**：`packages/design/src/tokens.css`、`packages/design/src/_tokens.scss`（替换为 Terrazzo 生成的产物与 SCSS 工具层）
- **不受影响**：`legal/design/` 目录保持不变，`legal/design/gen-tokens.mjs` 原样保留，继续用于生成 `legal/design/tokens.css`
- **消费方影响**：扩展包 (`packages/extension`) 后续需迁移 CSS 变量引用，不在本次变更范围
