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
| `--hub-color-surface-container-highest` | Dialog、Command Palette、最高局部表面。 |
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

## 圆角

| 令牌 | 用途 |
|------|------|
| `--hub-corner-extra-small` | 极小控件、checkbox。 |
| `--hub-corner-small` | 按钮、输入框、Chip、紧凑卡片。 |
| `--hub-corner-medium` | 标准卡片和面板。 |
| `--hub-corner-large` | 大侧栏、大分组容器。 |
| `--hub-corner-extra-large` | Dialog、Command Palette。 |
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
  outline: 3px solid color-mix(in srgb, var(--hub-color-role-primary) 42%, transparent);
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

- 背景使用 `surface-container-highest`。
- 阴影使用 `elevation-level-3`。
- 遮罩使用 `color-mix(in srgb, var(--hub-color-scrim) 32%, transparent)`。
- Dialog 圆角使用 `corner-extra-large`；紧凑 Popover 使用 `corner-medium`。

### 按钮

- 主按钮：`role-primary` / `role-on-primary`。
- 次级填充或低强调选中态：`container-primary` / `container-on-primary`。
- 中性按钮：透明或 `surface-container-high`，文字使用 `content-on-surface`。
- 危险按钮：高强调用 `role-error` / `role-on-error`，低强调用 `container-error` / `container-on-error`。

## 可访问性

- 正文文字对比度至少 4.5:1；大字和图标至少 3:1。
- 不要只用颜色表达状态；配合图标、文字、选中标记或位置变化。
- 所有可交互元素都要有可见 focus 状态。
- 高密度区域点击目标至少 32px；主要控件建议 40px 以上。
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
