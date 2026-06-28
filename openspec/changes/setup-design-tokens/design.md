## Context

HubTab 项目已从单包重构为 pnpm 大仓，现有三个工作区：`@hubtab/extension`（浏览器插件）、`@hubtab/design`（设计令牌包，目前手写 `--hub-*` 变量）、`@hubtab/ui`（共享 UI 组件包，空壳）。项目计划新增 `packages/website` 落地页。

`legal/design/` 目录下已维护了一套 Material 3 设计规范，包含：
- `gen-tokens.mjs`：基于 `@material/material-color-utilities` 从种子色 `#0044A0` 生成完整色板与语义色
- `tokens.css`：380 行 M3 令牌 CSS 文件，含 Tier 1 原始色板（96 个色阶）、Tier 2 语义色方案（亮/暗 60+ 个）、Tier 3 排版/间距/圆角/阴影
- `spec.html`：交互式设计规范展示页

而 `packages/design/src/` 下另有一套手写的 `--hub-*` 变量（品牌色 `#1372FD`），与 M3 规范不一致且语义覆盖率低。

本设计旨在以 `legal/design/` 的 M3 规范为权威来源，引入 Terrazzo 作为令牌构建引擎，建立单一真相源 → 多平台输出的自动化设计令牌体系。

**约束**：`legal/design/` 目录保持不变，gen-tokens.mjs 原样保留以继续服务 Cloudflare Pages 上的设计规范页面。

## Goals / Non-Goals

**Goals:**
- 建立以 DTCG JSON 为单一真相源的设计令牌体系
- 从 M3 种子色 `#0044A0` 自动计算完整色板，支持亮/暗双主题
- Terrazzo 一键构建输出 CSS 变量 + TypeScript 类型
- 亮/暗/跟随系统三态主题切换，纯 CSS 级联实现
- 提供 SCSS 工具函数层（断点、mixins、函数）供组件使用
- `@hubtab/extension` 和 `@hubtab/website` 共享同一套令牌

**Non-Goals:**
- 本次不迁移扩展中现有的 `--hub-*` 变量引用（后续单独变更）
- 不实现 SCSS 插件输出（SCSS 在此架构中仅用于组件层编写，令牌层用 CSS 变量）
- 不实现自定义 Utility CSS 类（token 使用以 CSS 变量为主）
- 不改变 `legal/design/` 目录内容

## Decisions

### 1. 令牌构建引擎：Terrazzo

**选择**：Terrazzo (`@terrazzo/cli` + `@terrazzo/plugin-css` + `@terrazzo/plugin-js`)

**理由**：
- 原生完整支持 W3C DTCG 规范，是唯一完全符合该规范的构建工具
- `permutations` 机制天然支持多主题输出（`:root` / `[data-theme]` / `@media prefers-color-scheme`），无需手写循环代码
- CSS 插件内置 CSS Color Level 4 支持，处理广色域颜色自动降级
- JS 插件输出 TypeScript `.d.ts`，Vue 组件可获得令牌名联合类型
- 配置简洁，一个 `terrazzo.config.ts` 即完整管线

**替代方案**：Style Dictionary。生态更成熟但 DTCG 支持仍在追赶中，且多主题配置需要额外 transformer 代码。考虑到本项目的 M3 色系已在 `gen-tokens.mjs` 中计算完成，Style Dictionary 的优势不突出。

### 2. DTCG JSON 生成方式：改造 gen-tokens.mjs

**选择**：复制 `legal/design/gen-tokens.mjs` 到 `packages/design/scripts/`，将输出格式从 CSS 字符串改为 DTCG JSON。所有 M3 计算逻辑（`SchemeTonalSpot`、色板推导、语义色赋值）保持不变。

**理由**：
- 避免手写 380 行令牌的重复劳动和人为错误
- 种子色 `#0044A0` 修改后只需重跑脚本，全量令牌自动更新
- 与 `legal/design/` 的生成器保持算法一致，两边输出语义相同

**替代方案**：手写 DTCG JSON。会随令牌数量增长而不可维护，且亮/暗双值易写错。

### 3. SCSS 分工：淘汰 token SCSS，保留组件 SCSS

**选择**：不启用 `@terrazzo/plugin-sass`。SCSS 在此架构中的角色从「生成令牌」变为「组件编写工具」：
- Terrazzo CSS 插件直接输出 CSS 变量文件（`tokens.css`），组件通过 `var(--token)` 引用
- 手写 `src/styles/_breakpoints.scss`、`src/styles/_functions.scss`、`src/styles/_mixins.scss` 供 Vue SFC `<style lang="scss">` 使用

**理由**：CSS 变量天然支持运行时动态切换，SCSS 变量编译时固化为静态值。亮/暗主题靠修改 `data-theme` 属性触发 CSS 级联，无需 SCSS 参与。SCSS 保留用于响应式断点、单位换算函数、组件布局模板。

### 4. 包结构：design 一包三用

**选择**：令牌、SCSS 工具、TS 类型全部放在 `@hubtab/design` 单个包内，不拆分为 tokens/styles/ui 三个独立包。

**理由**：当前仅 2 个消费方（extension + website），单人维护。只有当消费方 ≥3 或有独立发版需求时才值得拆包。统一包内按用途分子目录即可：`src/tokens/`（构建产物）、`src/styles/`（手写 SCSS 工具）、`src/index.ts`（统一导出）。

### 5. 令牌命名体系：沿用 M3 前缀

**选择**：使用 `--md-sys-*`、`--md-ref-*` 等 M3 标准前缀，与 `legal/design/tokens.css` 保持一致。通过 Terrazzo 的 `variableName` 选项可自定义前缀。

**理由**：保持与 Material 3 规范的语义对应关系，`legal/design/spec.html` 中已有的设计规范展示页可直接引用此令牌集。

## Risks / Trade-offs

- **[风险] Terrazzo 仍处于 2.x 早期阶段，API 可能变动** → 锁定版本号，升级前查阅迁移指南。Terrazzo 核心功能（CSS/JS 插件 + permutations）已稳定
- **[风险] 扩展中现存的 `--hub-*` 变量与新 M3 令牌命名不一致** → 本次变更后扩展会暂时无法正常渲染。需在 `tasks.md` 中明确标注「扩展迁移为后续变更」
- **[权衡] 仅输出 CSS 变量 + TS 类型，不生成 SCSS 变量** → 组件中需用 `var(--token)` 而非 `$token`。这是 CSS 变量体系的设计选择，牺牲 SCSS 编译检查换取运行时主题动态性
- **[权衡] gen-tokens.mjs 从 legal/design 复制而非符号链接** → 两处需独立维护。优点是不破坏 `legal/` 的独立性，缺点是两份代码需同步更新。考虑到生成逻辑成熟稳定、变更频率低，该权衡可接受

## Open Questions

- `--hub-*` 到 M3 的变量迁移计划时机：是否在本次变更中至少完成扩展的编译通过性修复？还是完全留给后续？
