# 原生标签组还原

在打开全部标签时，按浏览器原生标签组重建分组结构（组名、颜色、折叠状态）。

## Requirements

### Requirement: 以浏览器原生标签组形式还原已收藏的标签

系统必须在用户打开一个 HubTab 组中的全部标签时，若浏览器支持 `tabGroups` API，则重建其浏览器原生标签组结构。

#### Scenario: 还原属于有名称的浏览器原生组的标签

- **WHEN** 用户点击"打开全部"，且该 HubTab 组中有标签的 `browserGroupId > -1`、`browserGroupTitle` = "Research"、`browserGroupColor` = "blue"、`browserGroupCollapsed` = `false`
- **THEN** 系统必须先创建所有标签，再调用 `browser.tabs.group()` 将其编为一个原生组，最后调用 `browser.tabGroups.update()` 设置 title 为 "Research"、color 为 "blue"、collapsed 为 `false`

#### Scenario: 还原属于无名称的浏览器原生组的标签

- **WHEN** 用户点击"打开全部"，且标签的 `browserGroupTitle` 为 `null`
- **THEN** 系统仍需创建原生组并还原颜色和折叠状态，但省略 title 设置

#### Scenario: 还原混合的有组和无组标签

- **WHEN** 用户点击"打开全部"，且 HubTab 组中有 3 个来自原生组"工作"的标签和 2 个无原生组的标签
- **THEN** "工作"组的 3 个标签重建为浏览器原生组"工作"，无组的 2 个标签以独立标签形式创建

#### Scenario: 还原折叠状态的原生组

- **WHEN** 用户点击"打开全部"，且标签的 `browserGroupCollapsed` 为 `true`
- **THEN** 还原后的浏览器原生组必须以折叠状态创建

#### Scenario: 还原来自多个原生组的标签

- **WHEN** 用户点击"打开全部"，且 HubTab 组中有标签来自两个不同原生组"工作"（蓝色）和"购物"（粉色）
- **THEN** 系统必须分别还原每个原生组及其对应的名称和颜色，无组标签独立创建

#### Scenario: 浏览器不支持 tabGroups API

- **WHEN** 用户在 `browser.tabGroups` 为 `undefined` 的浏览器中点击"打开全部"
- **THEN** 所有标签以独立标签形式通过 `browser.tabs.create()` 创建，不进行编组
