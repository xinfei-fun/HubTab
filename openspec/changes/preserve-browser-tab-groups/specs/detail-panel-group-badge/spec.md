## 新增需求

### 需求：DetailPanel 预览框显示浏览器原生组角标

系统必须在 DetailPanel 的预览区域显示角标，标明当前选中的标签所属的浏览器原生组。

#### 场景：当前选中标签属于浏览器原生组

- **当** 用户在 DetailPanel 中选中一个 `browserGroupId > -1`、`browserGroupTitle` = "Research"、`browserGroupColor` = "blue" 的标签
- **则** 预览框右上角应显示一个 tile 角标，包含彩色指示块和组名 "Research"

#### 场景：当前选中标签不属于任何浏览器原生组

- **当** 用户在 DetailPanel 中选中一个 `browserGroupId` 为 `-1` 的标签
- **则** 预览框不显示任何浏览器组角标

#### 场景：当前选中标签属于无名称的浏览器原生组

- **当** 用户选中一个 `browserGroupTitle` 为 `null` 但有有效 `browserGroupColor` 的标签
- **则** 角标显示彩色指示块，但不显示组名文字

#### 场景：在标签列表中切换选中标签

- **当** 用户点击列表中另一个属于不同原生组"购物"（粉色）的标签
- **则** 角标应更新为反映新组的颜色和名称
