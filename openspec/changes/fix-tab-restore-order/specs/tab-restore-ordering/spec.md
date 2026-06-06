# 标签还原排序

还原标签组时按 `sortOrder` 字段确定标签创建顺序，确保还原后的浏览器标签栏顺序与收纳前一致。

## ADDED Requirements

### Requirement: 还原时按 sortOrder 排序创建标签

系统 SHALL 在还原标签组时，按每个标签的 `sortOrder` 升序排列后依次创建，确保还原后的标签顺序与收纳前一致。

#### Scenario: 全部为零散标签时顺序正确

- **WHEN** 用户点击"打开全部"，且该组的所有标签的 `browserGroupId` 均为 -1，`sortOrder` 分别为 0, 1, 2
- **THEN** 系统按 `sortOrder` 升序创建三个标签，浏览器标签栏中三者的相对顺序与原始一致

#### Scenario: 包含浏览器原生组时顺序正确

- **WHEN** 用户点击"打开全部"，且该组的标签 `sortOrder` 分别为 A=0, B=1(组X), C=2(组X), D=3, E=4(组Y), F=5(组Y)
- **THEN** 系统按 `sortOrder` 升序创建全部标签，浏览器标签栏中所有标签及组的相对顺序与原始一致

#### Scenario: 部分标签已删除后仍按 sortOrder 排序

- **WHEN** 用户点击"打开全部"，且该组原先 A(sortOrder=0), B(sortOrder=1), C(sortOrder=2)，其中 B 已被删除
- **THEN** 系统按 sortOrder 升序创建 A 和 C，两者顺序与收纳时一致
