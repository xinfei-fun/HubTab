## ADDED Requirements

### Requirement: 响应式断点 mixin
系统 SHALL 提供 `_breakpoints.scss` 文件，包含预定义断点地图（sm: 640px, md: 768px, lg: 1024px, xl: 1280px）和 `respond-to($key)` mixin，用于在 Vue SFC 的 `<style lang="scss">` 中编写响应式样式。

#### Scenario: 移动优先向上响应
- **WHEN** 在 SCSS 中使用 `@include respond-to(md) { width: 50%; }`
- **THEN** 编译后在 `@media (width >= 768px)` 媒体查询内生成对应样式

#### Scenario: 断点键名校验
- **WHEN** 使用不存在的断点键名（如 `respond-to(xxl)`）
- **THEN** SCSS 编译时报错或警告

### Requirement: 单位换算函数
系统 SHALL 提供 `_functions.scss` 文件，包含常用 SCSS 函数，包括 `rem($px)`（像素转 rem，基准 16px）和 `clamp()` 工具的封装函数。

#### Scenario: rem 转换
- **WHEN** 调用 `rem(16)`
- **THEN** 输出值为 `1rem`

#### Scenario: rem 转换支持自定义基准
- **WHEN** 调用 `rem(32, 16)`
- **THEN** 输出值为 `2rem`

### Requirement: 通用布局 mixin
系统 SHALL 提供 `_mixins.scss` 文件，包含组件级复用样式模板，包括 `flex-center`（水平垂直居中）、`visually-hidden`（无障碍隐藏）、卡片基类等。

#### Scenario: flex-center 生成居中布局
- **WHEN** 使用 `@include flex-center;`
- **THEN** 生成 `display: flex; align-items: center; justify-content: center;`

#### Scenario: visually-hidden 隐藏但可访问
- **WHEN** 使用 `@include visually-hidden;`
- **THEN** 元素在视觉上不可见但屏幕阅读器可访问

### Requirement: 统一入口导出
系统 SHALL 提供单一入口点，使消费包可通过 `@use '@hubtab/design'` 或 `@use '@hubtab/design/styles'` 同时引用所有 SCSS 工具。

#### Scenario: 统一引用
- **WHEN** Vue SFC 中写 `@use '@hubtab/design/styles' as *;`
- **THEN** 断点 mixin、函数和通用布局 mixin 均可用
