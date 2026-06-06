## 1. 入口排序

- [x] 1.1 在 `openGroupAsNative()` 中 `allTabs.value.filter(...)` 后追加 `.sort((a, b) => a.sortOrder - b.sortOrder)`，确保所有标签按 sortOrder 升序排列

## 2. 重构还原流程：先全部创建，后批量合组

- [x] 2.1 移除 `groupMap` / `ungrouped` 分区逻辑（第 184-194 行），改为一趟循环按 `sortOrder` 创建全部标签，同时记录 `{tabId, browserGroupId, browserGroupTitle, browserGroupColor, browserGroupCollapsed}`
- [x] 2.2 创建完成后扫描记录数组，对连续相同 `browserGroupId > -1` 的段并发调用 `browser.tabs.group()`
- [x] 2.3 对每个新创建的组并发调用 `browser.tabGroups.update()` 补上 title / color / collapsed 元数据

## 3. 验证

- [x] 3.1 运行 `pnpm compile` 确保无类型错误
- [ ] 3.2 手动测试：收藏含浏览器分组的标签后还原，确认组内顺序和穿插关系正确
- [ ] 3.3 手动测试：收藏全部为零散标签后还原，确认顺序正确
- [ ] 3.4 手动测试：Firefox (无 tabGroups API) 下还原，确认零散标签顺序正确
