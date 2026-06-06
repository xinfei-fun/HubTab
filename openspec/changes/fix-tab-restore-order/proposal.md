## Why

收纳标签时 `sortOrder` 正确记录了浏览器标签栏的顺序，但 `openGroupAsNative()` 在还原时未按 `sortOrder` 排序，导致还原后的标签顺序与原始标签栏不一致——无论标签是否有浏览器原生分组。

## What Changes

- `openGroupAsNative()` 统一按 `sortOrder` 升序排列所有标签后再创建，确保零散标签和分组内标签的顺序均正确还原
- 重构还原流程为"先全部按序创建，后批量合组"：一趟循环创建所有标签（保持 sortOrder 顺序），再对连续同组的 tabId 段调用 `browser.tabs.group()` 合组
- 消除"先创建分组标签 / 后创建独立标签"的拆分逻辑，避免分组与独立标签的穿插关系丢失

## Capabilities

### New Capabilities

- `tab-restore-ordering`: 还原标签时按收纳阶段记录的 `sortOrder` 排序，保证还原后的浏览器标签栏顺序与收纳前一致

### Modified Capabilities

- `native-tab-group-restore`: 更新"混合的有组和无组标签"还原场景，要求在创建阶段就保证全局 `sortOrder` 顺序，而非分组优先创建

## Impact

- `composables/useTabGroups.ts` — `openGroupAsNative()` 函数重构
- 不涉及数据模型、API 或外部依赖变更
