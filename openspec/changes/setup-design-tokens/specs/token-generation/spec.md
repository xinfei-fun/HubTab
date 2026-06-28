## ADDED Requirements

### Requirement: 从种子色生成原始色板
系统 SHALL 接收一个六位十六进制种子色（如 `#0044A0`），通过 Material 3 调色板算法自动计算 6 个调色板（primary、secondary、tertiary、neutral、neutral-variant、error），每个调色板生成 16 个色阶（0, 10, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100），以 `--md-ref-palette-{name}{tone}` 为命名规范输出为 DTCG JSON 格式。

#### Scenario: 默认种子色生成完整色板
- **WHEN** 运行令牌生成脚本，种子色为 `#0044A0`
- **THEN** 输出 DTCG JSON 包含 96 个原始色阶令牌（6 个调色板 × 16 个色阶），每个令牌的 `$type` 为 `color`，`$value` 为十六进制颜色

#### Scenario: 自定义种子色重新生成
- **WHEN** 修改种子色为 `#FF6600` 并重新运行生成脚本
- **THEN** 输出 DTCG JSON 中全部 96 个色阶基于新种子色重新计算，色值与 `#0044A0` 结果不同

### Requirement: 生成亮/暗双主题语义色
系统 SHALL 基于计算出的调色板，为一组语义色角色（background、surface、primary、on-primary、secondary、tertiary、error、outline、shadow 等 60+ 个 M3 标准角色）分别计算亮色方案和暗色方案的值，以 `--md-sys-color-{role}` 为命名规范输出。每个语义色令牌的 `$value` 为亮色模式默认值，暗色值通过 `$extensions.mode.dark` 表达。

#### Scenario: 亮/暗语义色都完整
- **WHEN** 生成脚本执行完毕
- **THEN** 每个语义色令牌同时具有亮色默认值和暗色 `$extensions` 值，且亮色与暗色值不同（如 primary 角色在亮色下接近色阶 40，暗色下接近色阶 80）

#### Scenario: 语义色角色覆盖 M3 标准
- **WHEN** 检查输出 JSON 的 `color` 部分
- **THEN** 至少包含 background、surface、surface-container、primary、on-primary、primary-container、secondary、tertiary、error、outline、surface-variant、on-surface、on-surface-variant、inverse-surface、inverse-primary、shadow、scrim 角色

### Requirement: 输出排版/间距/圆角/阴影令牌
系统 SHALL 除了颜色令牌外，还生成排版（type scale）、间距（spacing）、圆角（shape corners）、阴影（elevation）、状态透明度（state opacities）令牌。各令牌分别使用对应 DTCG 类型（typography、dimension、shadow 等）。

#### Scenario: 类型刻度令牌完整
- **WHEN** 检查输出 JSON 的 typescale 部分
- **THEN** 包含 15 个排版级别（display-large/medium/small、headline-large/medium/small、title-large/medium/small、label-large/medium/small、body-large/medium/small），每个含 fontSize、fontWeight、lineHeight、letterSpacing 属性

#### Scenario: 非颜色令牌不受主题模式影响
- **WHEN** 检查间距、圆角、阴影、状态透明度令牌
- **THEN** 这些令牌没有 `$extensions.mode` 修饰符（因为它们在不同主题下值不变）

### Requirement: 输出格式为 DTCG 标准 JSON
系统 SHALL 输出的令牌文件符合 DTCG 设计令牌 JSON 格式规范，每个令牌具有 `$type` 和 `$value` 字段，亮/暗多值通过 `$extensions.mode` 表达。Terrazzo CLI 能够直接读取并构建该 JSON。

#### Scenario: Terrazzo 可解析输出 JSON
- **WHEN** 生成脚本输出的 tokens.json 作为 Terrazzo 的输入源
- **THEN** `npx tz build` 执行成功，无解析错误，生成对应的 CSS 和 TS 文件
