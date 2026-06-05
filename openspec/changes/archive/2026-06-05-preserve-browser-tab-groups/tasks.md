## 1. 数据模型与权限

- [x] 1.1 在 `types/index.ts` 的 `Tab` 接口中新增 `browserGroupId`、`browserGroupTitle`、`browserGroupColor`、`browserGroupCollapsed` 四个字段
- [x] 1.2 在 `wxt.config.ts` 的 manifest permissions 中新增 `tabGroups`

## 2. 收纳 — 记录原生组元数据

- [x] 2.1 在 `background.ts` 中，`browser.tabs.query({ currentWindow: true })` 之后调用 `browser.tabGroups.query({ windowId })` 获取原生组列表
- [x] 2.2 用原生组查询结果构建 `Map<number, { title?, color, collapsed }>`
- [x] 2.3 构造每条 Tab 记录时，根据 `tab.groupId` 从 Map 取值填充 `browserGroupId`、`browserGroupTitle`、`browserGroupColor`、`browserGroupCollapsed`；无组标签（`groupId === -1`）全部设为 `null`
- [x] 2.4 用 `typeof browser.tabGroups !== 'undefined'` 做兼容性守卫

## 3. 还原 — 以原生组形式打开标签

- [x] 3.1 在 `composables/useTabGroups.ts` 中新增 `openGroupAsNative(groupId: string)` 方法
- [x] 3.2 实现降级逻辑：若 `browser.tabGroups` 不可用，退化为逐条 `browser.tabs.create()`
- [x] 3.3 实现分组还原：按 `browserGroupId` > -1 分组，每组先 `browser.tabs.create()` 创建标签，再 `browser.tabs.group({ tabIds })` 编组，最后 `browser.tabGroups.update(groupId, { title, color, collapsed })`
- [x] 3.4 无组标签（`browserGroupId === -1`）逐条 `browser.tabs.create()` 创建
- [x] 3.5 在 `useTabGroups()` 返回值中导出 `openGroupAsNative`

## 4. TabsCard — 视觉标识与接入

- [x] 4.1 在每个 `.tabItem` 左侧添加 3px 彩线，颜色根据 `tab.browserGroupColor`，仅当 `tab.browserGroupId > -1` 时显示
- [x] 4.2 实现 hover tile 效果：`.tabItem:hover` 时彩线展开为 pill 形标签，显示 `tab.browserGroupTitle`
- [x] 4.3 `browserGroupId === -1` 的标签行不显示彩线
- [x] 4.4 将 `openAllTabs()` 函数体替换为调用 `openGroupAsNative(props.group.id)`

## 5. DetailPanel — 预览区角标

- [x] 5.1 在 `DetailPanel.vue` 的 `.preview-container` 中添加浏览器原生组角标 tile
- [x] 5.2 角标定位于右上角（`position: absolute; top: 8px; right: 8px`）
- [x] 5.3 角标展示彩色指示块 + `activeTab.browserGroupTitle` 文字，半透明深色底 pill 样式
- [x] 5.4 仅当 `activeTab.browserGroupId > -1` 时显示角标
- [x] 5.5 验证切换列表中的不同标签时角标正确更新

## 6. 验证

- [x] 6.1 执行 `pnpm compile` 确保无类型错误
- [ ] 6.2 在 Chrome 中测试带有浏览器原生组标签的收纳流程（有组名 / 无组名 / 混合）
- [ ] 6.3 在 Chrome 中测试还原流程 — 验证原生组以正确的名称、颜色、折叠状态重建
- [ ] 6.4 在 Firefox 中测试平缓降级（无报错，标签以独立形式打开）
- [ ] 6.5 用已有 IndexedDB 旧数据（无新字段的记录）验证不会有报错
