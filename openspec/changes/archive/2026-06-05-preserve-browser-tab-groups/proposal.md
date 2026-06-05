## 为什么

用户使用 Chromium 浏览器（Chrome / Edge）的原生标签组功能组织标签页。一键收纳后再打开全部时，所有标签变成零散的独立标签，丢失了原有的分组结构（组名、颜色、折叠状态）。本变更让还原时能重建浏览器原生标签组，原样恢复用户整理好的结构。

## 改什么

- **采集端**：收纳标签时记录每个标签所属的浏览器原生组信息（组 ID、名称、颜色、折叠状态）
- **还原端**：打开全部标签时，按原生组重建浏览器标签组（含组名、颜色、折叠状态），无原生组的标签保持现有行为
- **视觉**：TabsCard 列表每行左侧增加彩色窄线标识所属原生组，hover 时展开为 tile 显示组名；DetailPanel 预览框右上角显示原生组角标 tile
- **兼容**：Firefox 或不支持 `tabGroups` API 的浏览器平缓降级为现有行为
- **数据**：`Tab` 类型新增 4 个可选字段；旧数据自动兼容（字段缺失时 `undefined > -1` 为 false，不触发分组逻辑）

## 能力

### 新增能力

- `browser-tab-group-metadata`：收纳时记录浏览器原生标签组的元数据（组 ID、名称、颜色、折叠状态）
- `native-tab-group-restore`：还原标签时调用 `browser.tabs.group()` + `browser.tabGroups.update()` 重建浏览器原生标签组结构
- `tab-list-group-visual`：TabsCard 列表中按浏览器原生组显示彩色窄线标识，hover 展示组名 tile
- `detail-panel-group-badge`：DetailPanel 预览框右上角显示当前标签所属原生组的角标 tile

### 修改的现有能力

<!-- 无现有规则需修改 -->

## 影响范围

- **types/index.ts**：`Tab` 接口新增 `browserGroupId`、`browserGroupTitle`、`browserGroupColor`、`browserGroupCollapsed`
- **wxt.config.ts**：manifest permissions 新增 `tabGroups`
- **entrypoints/background.ts**：收纳时查询 `browser.tabGroups.query()` 获取原生组元数据
- **composables/useTabGroups.ts**：新增 `openGroupAsNative(groupId)` 方法
- **entrypoints/dashboard/main/content/TabsCard.vue**：列表彩线 + hover tile 视觉；`openAllTabs` 改用新方法
- **entrypoints/dashboard/main/content/DetailPanel.vue**：预览框右上角原生组角标
- **composables/useDb.ts**：Dexie schema 无需升级（新字段为普通属性，不建索引）
