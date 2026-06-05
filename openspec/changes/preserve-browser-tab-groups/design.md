## 背景

HubTab 是一个 WXT 浏览器扩展，将用户打开的标签页收藏到 IndexedDB（Dexie）管理的自定义分组中。当前收纳逻辑将当前窗口所有标签塞入一个扁平分组，还原（`openAllTabs`）时逐个创建独立标签，不保留任何组织结构。Chromium 内核浏览器（Chrome >= 85、Edge >= 85）支持原生 `tabGroups` API，允许将标签页以组名、颜色和折叠状态进行可视化分组。Firefox 不支持该 API。

本次变更在收纳时保留浏览器原生组的元数据，在还原时重建原生组结构，不支持 `tabGroups` 的浏览器平缓降级。

### 现有架构

- **收纳**：`background.ts` 响应 `action.onClicked`，查询 `browser.tabs.query()`，批量写入 Dexie
- **还原**：`TabsCard.vue:openAllTabs()` 遍历 URL 调用 `browser.tabs.create()`
- **类型**：`Tab` 当前没有浏览器原生组相关字段
- **权限**：manifest 仅声明 `tabs`
- **API 风格**：使用 WXT 的 `browser.*` 适配层（底层 `@wxt-dev/browser`，不是 `webextension-polyfill`）

## 目标 / 非目标

**目标：**
- 收纳时在 Tab 记录上保存浏览器原生组的元数据（groupId、title、color、collapsed）
- 还原时将标签重建为浏览器原生组，含组名、颜色、折叠状态
- TabsCard 标签行和 DetailPanel 预览区显示原生组的视觉标识
- Firefox 等不支持 `tabGroups` API 的浏览器平缓降级
- 无需数据迁移，旧记录自动兼容

**非目标：**
- 不改变收纳的分组逻辑（一次点击仍生成一个 HubTab 组，不按原生组拆分）
- 不升级 Dexie schema 版本号
- 不改变导出/导入、分享功能的逻辑

## 决策

### 决策 1：原生组元数据存在 Tab 上，而非 TabGroup 上

**理由**：一个 HubTab 组可能包含来自多个浏览器原生组的标签。存在 Tab 级别支持每标签粒度的独立信息。浏览器原生组 ID 是每会话的临时 ID，仅在本次收纳内用于还原关系，无跨会话意义。

**备选方案**：在 TabGroup 上存 `Map<groupId, {tabs, metadata}>` — 更复杂，不符合 Dexie 扁平的查询模型。

### 决策 2：`browserGroupId` 存储 Chrome 原始 groupId（整数），无组时为 -1

**理由**：Chrome 对无组标签返回 `-1`（即 `TAB_GROUP_ID_NONE`）。直接存储该值避免 null 判断 — 用 `> -1` 即可表示"存在原生组"，对旧记录的 `undefined`（`undefined > -1` 即 `false`）和新记录的 `-1` 均正确。

**备选方案**：`number | null`，无组时为 null — 需要 `!= null` 判断，语义不如 `> -1` 明确，且与 Chrome API 惯例不一致。

### 决策 3：不需要 Dexie schema 迁移

**理由**：新增字段（`browserGroupId` 等）不建索引。Dexie 允许在对象上存储任意属性，无需升级 schema 版本。旧记录这些字段为 `undefined`，`undefined > -1` 为 `false`，等价于"无原生组"。

### 决策 4：还原分两步 — `browser.tabs.group()` 后 `browser.tabGroups.update()`

**理由**：Chrome 要求两步操作：先将 label 编组（返回 groupId），再更新组属性。这是唯一可用的 API。

流程：
```
1. const createdIds: number[] = []
2. for (const tab of groupTabs) { createdIds.push(await browser.tabs.create({...}).id) }
3. const groupId = await browser.tabs.group({ tabIds: createdIds })
4. await browser.tabGroups.update(groupId, { title, color, collapsed })
```

### 决策 5：视觉效果 — 行级彩色窄线 + hover tile

**理由**：每行标签左侧显示 3px 彩色窄线（`border-left`）。hover 时窄线展开为 pill 形 tile 展示组名。不使用组头分割线——分组关系通过相邻行的同色窄线自然传达。

### 决策 6：颜色直接用 `browser.tabGroups.Color` 枚举字符串

**理由**：API 返回的颜色字符串为 `"blue"`、`"red"` 等。可直接用作 CSS 类名或 `style` 属性值，无需额外的 hex 映射表。

### 决策 7：兼容性判断用 `typeof browser.tabGroups !== 'undefined'`

**理由**：WXT 的 `browser.tabGroups` 在 Firefox 下为 `undefined`，一个 typeof 判断即可决定是否走原生组逻辑。

## 风险 / 取舍

- **[风险] 组 ID 碰撞**：原生组 ID 是每窗口的临时 ID。不同收纳批次的组 ID 可能重复。 → **缓解**：还原仅在一个 HubTab 组内分组，跨 HubTab 组的 ID 碰撞不可能发生。
- **[风险] 标签创建在错误窗口**：`browser.tabs.create()` 默认在当前窗口创建。如用户在点击"打开全部"后切换窗口，标签可能落在非预期窗口。 → **缓解**：这是现有行为，不在本变更范围。
- **[风险] 权限变更提示**：manifest 新增 `tabGroups` 可能在扩展更新时触发权限警告。 → **缓解**：`tabGroups` 为低风险权限，Chrome 对非敏感权限自动静默授予。

## 未决问题

<!-- 全部决策已在探索阶段确认，无未决项 -->
