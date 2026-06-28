## ADDED Requirements

### Requirement: data-theme 属性驱动主题切换
系统 SHALL 支持通过设置 `<html>` 元素的 `data-theme` 属性切换亮/暗主题。属性值为 `light` 时应用亮色主题，为 `dark` 时应用暗色主题。所有通过 CSS 变量引用的颜色 SHALL 自动响应属性变化且无需重新渲染组件。

#### Scenario: 手动切换到暗色
- **WHEN** 执行 `document.documentElement.setAttribute('data-theme', 'dark')`
- **THEN** 页面上所有引用 `var(--color-*)` 的元素立即切换为暗色方案的值

#### Scenario: 手动切换到亮色
- **WHEN** 执行 `document.documentElement.setAttribute('data-theme', 'light')`
- **THEN** 页面上所有引用 `var(--color-*)` 的元素切换回亮色方案的值

#### Scenario: 亮暗切换不影响非颜色令牌
- **WHEN** 切换 `data-theme` 属性
- **THEN** 间距、圆角、阴影等非颜色 CSS 变量的计算值保持不变

### Requirement: 跟随系统主题（prefers-color-scheme）
系统 SHALL 在用户未手动设置主题时（`<html>` 元素不存在 `data-theme` 属性），通过 `@media (prefers-color-scheme: dark)` 媒体查询自动跟随操作系统主题偏好。

#### Scenario: 未手动设置时跟随系统暗色
- **WHEN** `<html>` 没有 `data-theme` 属性且操作系统设置为暗色模式
- **THEN** 页面自动应用暗色方案

#### Scenario: 未手动设置时跟随系统亮色
- **WHEN** `<html>` 没有 `data-theme` 属性且操作系统设置为亮色模式
- **THEN** 页面显示 `:root` 的默认亮色方案

#### Scenario: 手动设置后忽略系统偏好
- **WHEN** `<html>` 设置了 `data-theme="light"` 且操作系统为暗色模式
- **THEN** 页面使用亮色方案，`:root:not([data-theme])` 媒体查询不生效

### Requirement: Vue 端主题管理精简
系统 SHALL 提供 Vue 端主题管理的最小实现范式：通过 `useStorage` 持久化用户偏好（`light`/`dark`/`auto`），通过 `watchEffect` 同步到 `data-theme` 属性。主题切换逻辑不超过 15 行代码，不引入额外依赖。

#### Scenario: 主题偏好持久化
- **WHEN** 用户选择暗色主题并刷新页面
- **THEN** `data-theme` 属性自动恢复为 `dark`（从 localStorage 读取）

#### Scenario: Rake UI portal 内容跟随主题
- **WHEN** Reka UI 组件（如 SelectPortal）将内容传送到 `<body>` 末尾
- **THEN** 传送后的内容同样应用当前的 `--color-*` 变量值（因为 `data-theme` 在 `<html>` 上，影响全局 CSS 级联）
