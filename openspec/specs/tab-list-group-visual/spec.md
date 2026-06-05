# TabsCard 标签列表原生组视觉标识

在 TabsCard 标签行上显示彩色窄线 + hover 展开 tile，标识所属浏览器原生组。

## Requirements

### Requirement: TabsCard 标签行显示浏览器原生组视觉标识

系统必须在 TabsCard 的每条标签行上显示视觉标识，标明该标签所属的浏览器原生组。

#### Scenario: 标签属于浏览器原生组

- **WHEN** TabsCard 渲染一个 `browserGroupId > -1` 且 `browserGroupColor` 为 "blue" 的标签行
- **THEN** 该行左侧应显示一条 4px 宽的彩色窄线，颜色与该组颜色一致

#### Scenario: 标签不属于任何浏览器原生组

- **WHEN** TabsCard 渲染一个 `browserGroupId` 为 `-1` 的标签行
- **THEN** 该行不显示任何彩色窄线

#### Scenario: hover 时展开显示组名 tile

- **WHEN** 用户将鼠标悬浮在 `browserGroupTitle` 为 "Research" 的标签行上
- **THEN** 彩线应通过 `max-width` 过渡丝滑展开为一个 tile，显示组名 "Research"，推挤右侧内容

#### Scenario: hover 无组名的标签行

- **WHEN** 用户将鼠标悬浮在 `browserGroupTitle` 为 `null` 的标签行上
- **THEN** 彩线应展开为一个 tile，只显示颜色标识，不显示文字

#### Scenario: 悬浮效果每行独立

- **WHEN** 用户将鼠标悬浮在某一标签行上
- **THEN** 仅该行显示展开的 tile；其他行的彩线保持窄线状态
