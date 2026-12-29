# HubTab Agent 设计规范

本文件是 HubTab 项目的最终设计规范，供 agent 在实现、修改、评审 UI 时使用。产品代码应消费 `packages/design/dist/tokens.css` 生成的 `--hub-*` 令牌。

不要在产品 UI 中使用 Material 3 的 `--md-*` 变量。HubTab 的项目命名空间是 `--hub-*`。

## 事实源

| 层级 | 文件 | 职责 |
|------|------|------|
| 项目源 | `packages/design/spec/tokens.scss` | 人工可编辑的令牌事实源。 |
| DTCG | `packages/design/token.d/*.yaml` | 生成的 Terrazzo 输入。 |
| 运行时 CSS | `packages/design/dist/tokens.css` | 应用实际消费的令牌输出。 |

agent 实现 UI 时必须以 `dist/tokens.css` 和本规范为准。

## 设计原则

- HubTab 是浏览器扩展工具型界面，应安静、高效、可重复使用。
- 信息密度可以偏高，但不能拥挤；布局要利于扫描、比较和快速操作。
- 优先使用语义令牌，不直接使用 palette 令牌。
- 优先用 surface 层级建立界面层次，再考虑边框和阴影。
- 主色用于关键行动、激活状态、焦点和选中提示，不做大面积装饰。
- 组件结构应稳定可预期：侧栏、顶部工具、列表、详情面板、弹层是主要模式。
- 已有令牌能表达的颜色、间距、圆角、字体、阴影，不要写硬编码值。

## 引入方式

在应用入口附近引入生成后的 CSS：

```css
@import "@hubtab/design/tokens.css";
```

主题由文档根节点的 `data-theme` 控制：

```html
<html data-theme="light">
<html data-theme="dark">
```

如果没有设置 `data-theme`，`dist/tokens.css` 会跟随 `prefers-color-scheme`。

如果组件使用 SCSS，可以引入 authoring helper：

```scss
@use "@hubtab/design/utils/helper" as helper;

.card {
  @include helper.type-style(body-medium);
  padding: helper.spacing(4);
  border-radius: helper.corner(medium);
  background: helper.color(surface-container);
  color: helper.color(content-on-surface);
}
```

SCSS helper 只负责提升书写体验，输出仍应是 `var(--hub-*)`。不要从 `spec/tokens.scss` 直接取 Sass 色值，否则会破坏运行时主题切换。

## 色彩系统

组件应使用语义色。palette 令牌只用于检查、扩展语义色，或做极少数设计推导，不直接用于组件样式。

### 角色色

| 令牌 | 用途 |
|------|------|
| `--hub-color-role-primary` | 主操作、激活导航、焦点强调、选中标记。 |
| `--hub-color-role-on-primary` | 放在 `role-primary` 上的文字和图标。 |
| `--hub-color-container-primary` | 选中项背景、低强调主色容器。 |
| `--hub-color-container-on-primary` | 放在 `container-primary` 上的文字和图标。 |
| `--hub-color-role-secondary` | 次级强调；当 primary 过强时使用。 |
| `--hub-color-role-tertiary` | 少量表达型点缀，不用于普通控件。 |
| `--hub-color-role-error` | 错误、危险、破坏性操作。 |

### 表面色

| 令牌 | 用途 |
|------|------|
| `--hub-color-surface` | 页面 / 应用底色。 |
| `--hub-color-surface-container-lowest` | 最低浮层、亮色模式下的白色卡片。 |
| `--hub-color-surface-container-low` | 侧栏、应用框架、低强调面板。 |
| `--hub-color-surface-container` | 卡片、列表组、详情面板。 |
| `--hub-color-surface-container-high` | 抬升控件、hover 表面、popover 主体。 |
| `--hub-color-surface-container-highest` | Command Palette、最高局部表面。 |
| `--hub-color-surface-variant` | 弱表面、预览区、空状态区域。 |

### 内容与工具色

| 令牌 | 用途 |
|------|------|
| `--hub-color-content-on-surface` | 主要文字和图标。 |
| `--hub-color-content-on-surface-variant` | 次级文字、元信息、弱图标。 |
| `--hub-color-outline` | 强边框、输入框描边。 |
| `--hub-color-outline-variant` | 分割线、弱边框。 |
| `--hub-color-inverse-surface` | Toast、Tooltip、高对比短暂 UI。 |
| `--hub-color-inverse-on-surface` | 放在 inverse surface 上的文字和图标。 |
| `--hub-color-shadow` | 阴影源色。 |
| `--hub-color-scrim` | 遮罩源色。 |

## 色彩规则

- 文字必须使用 `content-on-surface`、`content-on-surface-variant`，或与背景匹配的 `on-*` 令牌。
- 主色 / 错误色填充按钮上的文字不得使用 `content-on-surface`，应使用匹配的 `role-on-*`。
- 选中行、Chip、Tab、低强调激活态优先使用 `container-primary`。
- `role-primary` 适合激活标记、leading icon、主按钮，不要铺满所有选中背景。
- 分割线使用 `outline-variant`；需要明确边界的控件才使用 `outline`。
- 临时交互层优先使用 `color-mix()` 组合语义色和 state opacity。

示例：

```scss
.tab-card {
  background: var(--hub-color-surface-container);
  color: var(--hub-color-content-on-surface);
  border: 1px solid color-mix(in srgb, var(--hub-color-outline-variant) 44%, transparent);
  border-radius: var(--hub-corner-medium);
}

.tab-card[aria-selected="true"] {
  background: var(--hub-color-container-primary);
  color: var(--hub-color-container-on-primary);
}
```

## 排版

HubTab 使用系统字体栈。不要随意写字号，优先使用 type scale 令牌。

| 等级 | 用途 |
|------|------|
| `title-large` | 页面标题或主要面板标题。 |
| `title-medium` | 区块标题、卡片标题。 |
| `title-small` | 紧凑标题、列表组标题。 |
| `body-large` | 重要说明文字。 |
| `body-medium` | 默认 UI 文本。 |
| `body-small` | 元信息、辅助说明。 |
| `label-large` | 按钮和主要控件。 |
| `label-medium` | Chip、Tab、紧凑控件。 |
| `label-small` | 计数、徽标、极小元信息。 |

使用排版令牌时按属性引用：

```scss
.title {
  font-family: var(--hub-type-title-medium-font);
  font-size: var(--hub-type-title-medium-size);
  font-weight: var(--hub-type-title-medium-weight);
  line-height: var(--hub-type-title-medium-line-height);
  letter-spacing: var(--hub-type-title-medium-letter-spacing);
}
```

## 间距

间距是紧凑的 4px 基准 scale：

| 令牌 | 值 | 用途 |
|------|----|------|
| `--hub-spacing-1` | 4px | 极小间隔。 |
| `--hub-spacing-2` | 8px | 图标 / 文本间隔、紧凑内部 gap。 |
| `--hub-spacing-3` | 12px | 小控件组。 |
| `--hub-spacing-4` | 16px | 默认组件 padding。 |
| `--hub-spacing-5` | 20px | 舒适面板 padding。 |
| `--hub-spacing-6` | 24px | 主要面板 padding。 |
| `--hub-spacing-8` | 32px | 区块间隔。 |
| `--hub-spacing-12` | 48px | 大布局间隔。 |
| `--hub-spacing-16` | 64px | 少量页面级间距。 |

扩展工具界面中优先使用 `spacing-2` 到 `spacing-6`。更大的间距只用于主要布局分隔。

## 控件尺寸

[查看五档实尺寸对照](./spec.html#controls)。这是组件迁移的目标规范。尺寸单位为 CSS px，图标按 SVG 画布计算。

| 尺寸 | 高度 | 字号 / 行高 | 文字按钮单侧留白 | 输入框单侧留白 | 图文间距 | 内嵌图标 | 独立图标 | 输入框与图标按钮圆角 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| xxs | 24 | 12 / 16 | 12 | 8 | 4 | 16 | 16 | 4 |
| xs | 28 | 12 / 16 | 16 | 8 | 4 | 16 | 20 | 8 |
| sm | 32 | 14 / 20 | 16 | 12 | 8 | 20 | 20 | 8 |
| md | 36 | 14 / 20 | 20 | 12 | 8 | 20 | 20 | 8 |
| lg | 40 | 14 / 20 | 24 | 12 | 8 | 20 | 24 | 8 |

- 外框使用 `--hub-control-height-{size}`，图标使用 `--hub-icon-size-{sm,md,lg}`。同档并排等高、垂直居中，组内间距 8。图标与文字行高匹配，独立图标允许视觉补偿。
- Checkbox 的方框跟随内嵌图标尺寸，带文字的整行点击区域跟随控件高度。无文字时保持同档正方形点击区域。
- 文字默认 `normal`，需要明确强调时才用 `bold`。按钮只借用排版令牌的字号与行高，不继承字重。保留系统字体。
- 视觉高度与点击热区分别检查。密集行内优先扩大透明热区，避免遮住邻近操作。

## 圆角

| 令牌 | 用途 |
|------|------|
| `--hub-corner-extra-small` | 极小控件、checkbox。 |
| `--hub-corner-small` | 按钮、输入框、Chip、紧凑卡片。 |
| `--hub-corner-medium` | 标准卡片和面板。 |
| `--hub-corner-large` | Dialog、大侧栏、大分组容器。 |
| `--hub-corner-extra-large` | Command Palette。 |
| `--hub-corner-full` | Pill、圆形图标、头像。 |

卡片通常使用 `small` 或 `medium`。工具型界面避免大面积过圆容器。

## 阴影

阴影少用。默认层级优先用 surface 颜色变化表达。

| 令牌 | 用途 |
|------|------|
| `--hub-elevation-level-0` | 平面 / 默认。 |
| `--hub-elevation-level-1` | 轻微抬升的 sticky chrome 或 hover lift。 |
| `--hub-elevation-level-2` | Menu、小 Popover。 |
| `--hub-elevation-level-3` | Dialog、Command Palette、导航抽屉。 |
| `--hub-elevation-level-4` | 拖拽或激活过程中的临时抬升。 |
| `--hub-elevation-level-5` | 最高临时层。 |

## 交互状态

状态透明度令牌：

| 令牌 | 用途 |
|------|------|
| `--hub-state-hover-opacity` | Hover 叠层。 |
| `--hub-state-focus-opacity` | Focus 叠层。 |
| `--hub-state-pressed-opacity` | Pressed 叠层。 |
| `--hub-state-dragged-opacity` | Dragged 叠层。 |

> 这些令牌的值是**百分比**（例如 hover 为 `8%`），可直接作为 `color-mix()` 的权重或 `opacity` 的值使用。

示例：

```scss
.item:hover {
  background: color-mix(
    in srgb,
    var(--hub-color-surface-container),
    var(--hub-color-content-on-surface) var(--hub-state-hover-opacity)
  );
}
```

所有可交互元素必须保留清晰的 `:focus-visible`：

```scss
:focus-visible {
  outline: 2px solid var(--hub-color-role-primary);
  outline-offset: 2px;
}
```

## 组件指导

### 侧栏

- 背景使用 `surface-container-low`。
- 激活项使用 `container-primary` 背景和 `container-on-primary` 文本，或使用 `role-primary` 做左侧标记。
- 分组标题使用 `label-small` 和 `content-on-surface-variant`。

### 工具栏与搜索

- 搜索框 / 输入框表面使用 `surface-container-high` 或 `surface-container-lowest`。
- 输入框边框默认 `outline-variant`，focus 时增强为 `outline` 或主色 focus ring。
- 快捷键提示、次级控制使用 `content-on-surface-variant`。

### 卡片与列表

- 默认卡片背景使用 `surface-container`。
- 高密度列表可以保持平面，用 `outline-variant` 分割。
- 选中行使用 `container-primary`；危险状态使用 error container 令牌。
- 不要嵌套卡片。用区块间距、分割线和 surface 变化表达层级。

### 详情面板

- 背景使用 `surface-container-lowest` 或 `surface-container`。
- 预览区 / 空状态区域使用 `surface-variant`。
- 元信息使用 `body-small` 或 `label-small`，颜色用 `content-on-surface-variant`。

### Dialog 与 Popover

- 模态任务使用 HubDialog，具体尺寸与交互见下方 Dialog 规范。
- 紧凑 Popover 保持 Surface Container Highest、Elevation 3 和 Medium 圆角。

## Dialog

HubTab 参考 M3 的弹窗结构，采用项目自己的圆角和排版。用于短表单与确认操作。

| 部位 | 规范 |
| --- | --- |
| 容器 | `--hub-color-surface-dialog`（浅色 Neutral 96，深色 Neutral 17），Large 圆角 16px，Elevation 3，内边距 24px。遮罩为 Scrim 32%。 |
| 宽度 | `width` 指含内边距的外宽，默认 400px，通常限制为 280–560px。新增空间传 440px，内容宽 392px。窄屏优先保留左右各 24px。 |
| 标题 | Title Large，右侧可放 xs 关闭按钮。 |
| 正文 | 描述使用 Body Medium。各区域间距 16px，高度随内容变化，长正文独立滚动。 |
| 操作区 | 可选，靠右排列，间距 8px，空间不足时换行。新建空间的取消和创建按钮最小宽度分别为 64 和 80px。 |

打开后焦点留在弹窗内，关闭后回到触发按钮。默认允许 Esc 和点击遮罩关闭。禁用关闭方式时应保留可用的退出操作。表单由业务层负责校验与提交，失败时保留输入。

## Button

[查看变体、状态与组合](./spec.html#buttons)。默认 md，胶囊形，按文案自然增长。前置、后置图标只在图标所在侧减少 4px 留白。Text 两侧各减 4px，每侧至少 8px。

| 类型 | 背景 | 前景 | 用途 |
|---|---|---|---|
| Filled | Primary | On Primary | 创建、保存等主操作 |
| Tonal | Secondary Container | On Secondary Container | 添加、导入等次级操作 |
| Elevated | Surface Container Low | Primary | 需要与背景分离的操作，默认阴影 1，悬浮 2 |
| Outlined | 透明，1px Outline 描边 | Primary | 导出等辅助操作 |
| Text | 透明 | Primary | 取消、返回 |

同组优先只放一个 Filled。危险操作用明确动词。Filled 用 Error / On Error，Tonal 用 Error Container / On Error Container，Outlined 和 Text 用 Error 前景。编辑时用 Text 删除入口，确认删除时用 Filled。

## IconButton

[查看图标按钮](./spec.html#icon-buttons)。默认 sm，正方形。Standard 使用透明底和 On Surface Variant，交互时前景变为 On Surface。Filled 和 Tonal 沿用文字按钮配色，Outlined 使用 Outline 描边与 On Surface Variant 前景。左栏加号保持 20/28，迁移时旧 sm 对应新 xs。

每个按钮必须具有可访问名称。保留 HubTooltip 的现有视觉，默认以名称作为提示，支持悬浮和键盘聚焦。背景 Inverse Surface、文字 Inverse On Surface，字号 12、行高 16、上下内边距 4、左右 8、圆角 4。

### 两类按钮的交互

- [状态层](./spec.html#states)取当前前景色，默认 0%，悬浮 8%，聚焦和按下 10%。拖动 16% 仅供可拖动元素使用。状态不累加。
- 键盘焦点外框 Primary 2px，偏移 2px。按下立即反馈，无位移，松开及悬浮过渡 120ms。
- 禁用时内容用 On Surface 38%，有底色的背景或描边用 On Surface 12%。去除阴影，禁止交互。

## Text Field

[查看单行输入框示例](./spec.html#text-fields)。默认 md，宽度随容器。xxs、xs 用于密集行内编辑，sm 用于工具栏，md 用于常规表单，lg 用于主要输入区域。新增空间使用 lg，与 40px 空间标识并排。

控件高度只包含输入容器。标签在上方，间距 8px。辅助说明或错误在下方，间距 4px。并排时对齐输入容器，标签和说明不参与等高计算。图标与输入文字垂直居中，上下留白各为（高度 − 行高）÷ 2。

| 部位 | xxs、xs | sm、md、lg |
| --- | --- | --- |
| 输入文字与占位文字 | `body-small`，12 / 16 | `body-medium`，14 / 20 |
| 前后内嵌图标 | `icon-size-sm`，16 | `icon-size-md`，20 |
| 水平内边距 | `spacing-2`，8 | `spacing-3`，12 |
| 图文间距 | `spacing-1`，4 | `spacing-2`，8 |
| 圆角 | xxs 用 `corner-extra-small`，4；xs 用 `corner-small`，8 | `corner-small`，8 |

标签使用 `label-large`，辅助和错误文字使用 `body-small`。标签与输入文字使用 `content-on-surface`，占位文字、图标和说明使用 `content-on-surface-variant`。使用可关联的标签，不能仅靠占位文字传达字段含义。

| 状态 | 表现 |
| --- | --- |
| 默认 | `surface-container-lowest` 底色，1px `outline-variant` 内描边。 |
| 悬浮 | 描边增强为 `outline`。 |
| 聚焦 | 2px `role-primary` 内描边，键盘焦点保持清晰。描边不挤占文字或图标空间。 |
| 错误 | `role-error` 描边和错误说明，聚焦时描边加至 2px。错误替换辅助说明，输入文字保持正常颜色。 |
| 只读 / 禁用 | 只读允许聚焦、选择与复制。禁用时弱化内容，退出键盘焦点顺序。 |

## Checkbox

[查看五档尺寸与交互示例](./spec.html#checkbox)。用于独立开关选项或从一组项目中多选。默认 md。新增空间中的“设为默认收纳位置”默认未选，只有创建成功才应用。

### 尺寸与对齐

| 尺寸 | 单行点击高度 | 方框外边长 | 字号 / 行高 | 方框与文字间距 | 上下各留 |
| --- | ---: | ---: | ---: | ---: | ---: |
| xxs | 24 | 16 | 12 / 16 | 4 | 4 |
| xs | 28 | 16 | 12 / 16 | 4 | 6 |
| sm | 32 | 20 | 14 / 20 | 8 | 6 |
| md | 36 | 20 | 14 / 20 | 8 | 8 |
| lg | 40 | 20 | 14 / 20 | 8 | 10 |

- 行高下限取 `--hub-control-height-{size}`。xxs、xs 用 `icon-size-sm`、`body-small`、`spacing-1`，其余用 `icon-size-md`、`body-medium`、`spacing-2`。方框圆角统一用 `corner-extra-small`（4px）。
- 带文字时方框左边缘对齐表单内容，点击方框或文字均可切换。换行时方框对齐首行，后续文字与首行文字对齐。独立使用时方框居中，并提供可访问名称。

### 选择与反馈

| 状态 | 表现与行为 |
| --- | --- |
| 未选 | 透明底，2px `outline` 内描边。 |
| 已选 / 半选 | `role-primary` 填充，`role-on-primary` 对勾或横线。半选仅表示部分子项被选中，激活后全选。 |
| 悬浮 | 未选时描边变为 `role-primary`，框内叠加同色。已选和半选在主色底上叠加 `role-on-primary`，标记保持原色。叠色仅限方框内，透明度取 `state-hover-opacity`（8%），移入和移出过渡 120ms。 |
| 按下 | 沿用悬浮配色，框内叠色取 `state-pressed-opacity`（10%）。按下立即反馈，松开过渡 120ms。 |
| 键盘聚焦 | 2px 主色焦点环，偏移 2px。Tab 移动焦点，空格切换。 |
| 禁用 | 保留选择标记，整体不透明度 38%，不可切换，不进入 Tab 顺序。 |

文字始终使用 `content-on-surface`。普通选项只在未选和已选之间切换。全选框根据子项自动计算未选、半选或已选，半选需向辅助技术表达混合状态。

## 可访问性

- 正文文字对比度至少 4.5:1；大字和图标至少 3:1。
- 不要只用颜色表达状态；配合图标、文字、选中标记或位置变化。
- 所有可交互元素都要有可见 focus 状态。
- 桌面点击热区优先达到 32 × 32px，主要控件建议 40px 以上。空间有限时允许 24 或 28px 的独立目标，热区不得重叠。
- 尊重 `prefers-reduced-motion`；不要让理解依赖动画。

## 禁止事项

- 不要在产品 UI 中使用 `--md-*` 变量。
- 不要手改 `token.d/*.yaml` 或 `dist/tokens.css`。
- 有令牌可用时，不要写 raw hex。
- 不要在组件中直接使用 palette token；需要新语义时先补充语义 token。
- 大范围视觉调整必须更新 `spec/tokens.scss` 并重新生成令牌。

## 更新流程

1. 在 `spec/tokens.scss` 中写入最终项目令牌选择。
2. 运行 `pnpm --filter @hubtab/design tokens`。
3. 运行 `pnpm --filter @hubtab/design build`。
4. 实现 UI 时使用 `dist/tokens.css` 和本规范。
