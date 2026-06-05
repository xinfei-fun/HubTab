## 新增需求

### 需求：收纳时记录浏览器原生标签组的元数据

系统必须在用户点击扩展工具栏按钮一键收纳时，在每条 Tab 记录上保存其所属浏览器原生组的信息（组 ID、名称、颜色和折叠状态）。

#### 场景：标签属于有名称的浏览器原生组

- **当** 用户点击扩展工具栏按钮，且当前窗口中有标签属于浏览器原生组"Research"（颜色 blue，未折叠）
- **则** 每条收纳的 Tab 记录中 `browserGroupId` 设为该原生组 ID，`browserGroupTitle` 设为 "Research"，`browserGroupColor` 设为 "blue"，`browserGroupCollapsed` 设为 `false`

#### 场景：标签属于无名称的浏览器原生组

- **当** 用户点击扩展工具栏按钮，且标签属于一个未设置名称的浏览器原生组
- **则** 该 Tab 记录的 `browserGroupTitle` 设为 `null`

#### 场景：标签不属于任何浏览器原生组

- **当** 用户点击扩展工具栏按钮，且标签不属于任何浏览器原生组（groupId 为 -1）
- **则** 该 Tab 记录的 `browserGroupId` 设为 `-1`，`browserGroupTitle`、`browserGroupColor`、`browserGroupCollapsed` 均设为 `null`

#### 场景：浏览器不支持 tabGroups API（Firefox）

- **当** 用户在 `browser.tabGroups` 为 `undefined` 的浏览器中点击扩展工具栏按钮
- **则** 所有收纳的 Tab 记录 `browserGroupId` 均设为 `-1`，其他原生组字段均设为 `null`

#### 场景：一个窗口中存在多个原生组

- **当** 用户点击扩展工具栏按钮，窗口中有两个浏览器原生组"工作"和"个人"以及无组标签
- **则** 属于"工作"组的标签带有"工作"的元数据，属于"个人"组的标签带有"个人"的元数据，无组标签的原生组字段为 `null`
