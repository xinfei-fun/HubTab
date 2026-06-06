## Context

`openGroupAsNative()` 是 `composables/useTabGroups.ts` 中的核心还原函数，负责将 IndexedDB 中存储的标签组恢复到浏览器标签栏。当前实现存在两个顺序缺陷：

1. 从 `allTabs` 取标签时未按 `sortOrder` 排序（而同一文件中的 `getTabsByGroup()` 已正确排序，未被复用）
2. 先遍历 `groupMap` 创建所有分组标签，再遍历 `ungrouped` 创建独立标签——导致分组标签总是排在独立标签前面

收纳阶段 (`background.ts`) 已正确记录 `sortOrder`（`browser.tabs.query` 返回的 `idx`），数据完整无误。

## Goals / Non-Goals

**Goals:**
- 还原后标签栏中所有标签（无论是否有浏览器分组）的顺序与收纳前一致
- 还原后浏览器原生组内的子标签顺序与收纳前一致
- 还原后分组与独立标签的穿插关系与收纳前一致

**Non-Goals:**
- 不改变数据模型（`sortOrder`、`browserGroupId` 等字段不变）
- 不改变其他入口的还原行为（如导入、单标签打开）
- 不处理跨窗口还原

## Decisions

### Decision 1: 排序在 `openGroupAsNative` 入口统一完成

**方案**: 在第 173 行 filter 之后立即 `.sort((a, b) => a.sortOrder - b.sortOrder)`。

**替代方案**: 调用已有的 `getTabsByGroup(groupId)` — 该函数已包含相同的 filter + sort 逻辑。

**选择**: 统一在入口排序，后续所有分区（groupMap、ungrouped）自然继承正确顺序。

**理由**: 最小改动，不引入新函数调用链。`getTabsByGroup()` 依赖 `allTabs` 的 shallowRef 触发，而 `openGroupAsNative` 内部直接用 `allTabs.value` 同步读取，保持一致。

### Decision 2: 采用"先全部创建，后批量合组"的流程

**当前流程**:
```
tabs → 按 browserGroupId 分区 → 每组: create → group → 独立标签: create
```

**新流程**:
```
tabs (已排序) → 一趟循环创建全部 → 扫描连续同组段 → group() → update 元数据
```

**理由**:

1. Chrome 的 `tabs.create()` 在 `active: false` 时按调用顺序追加新标签，一趟循环保证全局 sortOrder 顺序。
2. Chrome 同一原生组的标签在原标签栏上必定连续，创建后天然相邻，`tabs.group()` 只是将它们框起，不改变位置。
3. 分组操作可以并发（组之间互不依赖），N 个 `create` 串行 + G 个 `group` 并发，优于每标签一条 `group` 的串行方案。

### Decision 3: 分组阶段使用两遍扫描而非 Map 预分区

**方案**: 一趟循环创建时，在数组中记录 `{tabId, browserGroupId}`。创建完成后扫描该数组，将连续相同 `browserGroupId > -1` 的段合并为 `group()` 调用。

**理由**: Map 预分区破坏了全局顺序——`groupMap` 的遍历顺序取决于各 `browserGroupId` 首次出现的位置（受排序影响），且分组标签总是先于独立标签创建。扫数组的方式天然保持全局顺序。

## Risks / Trade-offs

- **性能**: 分组请求从每组模块内串行变为并发，性能提升。标签创建仍需串行（Chrome API 限制），性能不变。
- **分区逻辑简化**: 移除 `groupMap` + `ungrouped` 分区，用一个记录数组替代，代码行数相当但逻辑更线性。
