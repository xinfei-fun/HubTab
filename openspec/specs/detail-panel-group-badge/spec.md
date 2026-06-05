# DetailPanel 预览框原生组角标

DetailPanel 预览区右上角显示浏览器原生组的 ribbon 形角标 tile。

## Requirements

### Requirement: DetailPanel 预览框显示浏览器原生组角标

系统必须在 DetailPanel 的预览区域右上角显示 ribbon 形角标，标明当前选中的标签所属的浏览器原生组。

#### Scenario: 当前选中标签属于浏览器原生组

- **WHEN** 用户在 DetailPanel 中选中一个 `browserGroupId > -1`、`browserGroupTitle` = "Research"、`browserGroupColor` = "blue" 的标签
- **THEN** 预览框右上角应显示一个斜角梯形 ribbon 角标，使用组颜色为底、白色文字显示组名 "Research"，`clip-path` 切出左斜边形状

#### Scenario: 当前选中标签不属于任何浏览器原生组

- **WHEN** 用户在 DetailPanel 中选中一个 `browserGroupId` 为 `-1` 的标签
- **THEN** 预览框不显示任何浏览器组角标

#### Scenario: 当前选中标签属于无名称的浏览器原生组

- **WHEN** 用户选中一个 `browserGroupTitle` 为 `null` 但有有效 `browserGroupColor` 的标签
- **THEN** 角标显示彩色 ribbon 形状，但不显示组名文字

#### Scenario: 在标签列表中切换选中标签

- **WHEN** 用户点击列表中另一个属于不同原生组"购物"（粉色）的标签
- **THEN** 角标应更新为反映新组的颜色和名称
