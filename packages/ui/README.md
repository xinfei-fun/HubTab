# @hubtab/ui

HubTab 的 Vue 组件库包。目前提供 `HubButton`、`HubIconButton`、`HubTooltip`、`HubTextField`、`HubCheckbox` 和 `HubDialog`。

## HubCheckbox

按[复选框规范](../design/spec/spec.md#checkbox)提供五档尺寸，默认 `md`。文字和方框都可以点击，键盘聚焦时按空格切换。

```vue
<HubCheckbox v-model="makeDefault" label="设为默认收纳位置" />
<HubCheckbox v-model="selected" size="sm" aria-label="选择标签组" />
```

- 普通选项使用布尔值，默认未选。全选框由业务层根据子项计算 `HubCheckboxValue`，部分选中时传入 `'indeterminate'`，此时点击或按空格会发出 `true`。
- 文案可用 `label` 或默认插槽。无文字时提供 `aria-label` 或 `aria-labelledby`。按钮或链接放在复选框外。
- 支持 `disabled`、`name`、`value` 和 `required`。表单中只有已选且启用的具名项提交值，默认值为 `on`。半选只用于汇总展示，必填校验应放在实际提交的选项上。

## HubTextField

单行文本输入，使用字符串 `v-model`。支持 [五档控件尺寸](../design/spec/spec.md#控件尺寸)，默认 `md`。标签和说明不计入输入框高度。

```vue
<HubTextField
  v-model="name"
  label="空间名称"
  placeholder="输入空间名称"
  size="lg"
  :error="nameError"
  clearable
  clear-label="清除内容"
/>
```

- 使用 `label` 属性或同名插槽。外部标签通过 `for` 对应传入的 `id`，无可见标签时提供 `aria-label`。
- `leading`、`trailing` 插槽支持图标和操作。直接放入的 SVG 按内嵌图标尺寸显示。装饰图标应标记 `aria-hidden="true"`。
- `description` 提供辅助说明。`error` 非空时替换说明，输入框自动关联提示并标记无效。业务层负责校验与翻译。
- `clearable` 默认关闭。可编辑且有值时显示清除按钮，清除后焦点返回输入框。多语言页面传入 `clear-label`。
- `show-count` 与原生 `maxlength` 均按 UTF-16 码元计数。按用户可见字符限制长度的表单需自行分段校验。
- `class` 和 `style` 用于外层布局，其余原生属性和事件透传给输入框。组件引用提供 `focus()`、`blur()`、`select()`。

## HubDialog

按[弹窗规范](../design/spec/spec.md#dialog)渲染到 body。可使用 `v-model:open` 控制，或仅用 `trigger` 插槽管理开关。

```vue
<HubDialog v-model:open="open" title="新增空间" :width="440" close-label="关闭">
  <template #trigger><HubButton>新增空间</HubButton></template>
  <form id="space" @submit.prevent="save"><!-- 表单字段 --></form>
  <template #footer>
    <HubButton variant="text" @click="open = false">取消</HubButton>
    <HubButton type="submit" form="space">创建</HubButton>
  </template>
</HubDialog>
```

- `title` 必填，支持同名插槽。可选 `description` 在默认插槽之前展示。`width` 为数字，单位 px，默认 400。
- `showClose`、`closeOnEscape`、`closeOnOverlayClick` 默认开启。`closeLabel` 默认“关闭”，多语言页面传入翻译。
- `trigger` 放单个可聚焦按钮。使用 `openAutoFocus`、`closeAutoFocus` 事件自定义焦点时先调用 `event.preventDefault()`。无触发按钮时由调用方负责恢复焦点。
- `footer` 中的操作由业务组件处理，保存成功后设置 `open = false`。

## 定位

`@hubtab/ui` 是产品级组件库，不是通用 UI framework。

- 公共 API 只暴露 HubTab 自己的组件、类型和样式入口。
- 视觉系统来自 `@hubtab/design`，UI 包不维护第二套 token。
- 复杂交互可以在内部使用 headless primitives，例如 `reka-ui`。
- 业务包不直接依赖 UI 包内部选择的 headless 库。

```text
@hubtab/design
  tokens / CSS variables / JS vars / SCSS helpers

@hubtab/ui
  Vue product components
  public HubTab API
  internal headless implementation
```

## 目录

```text
packages/ui/
├── src/
│   ├── index.ts          # 公共 TS 入口
│   ├── types.ts          # 共享组件 API 类型
│   ├── components/       # 组件实现
│   ├── composables/      # 未来组件内部组合函数
│   └── internal/         # 内部实现适配层，不作为公共 API
├── vite.config.ts        # library build
├── tsconfig.json         # 类型检查
└── tsconfig.build.json   # 声明文件输出
```

## `.gitkeep`

Git 不会追踪空目录。`composables/.gitkeep`、`internal/.gitkeep` 是空目录占位文件，用来把目录边界提交进仓库。

等对应目录里有真实文件后，可以删除这些 `.gitkeep`。

## 按钮

首次启动扩展前和修改组件后，运行 `pnpm ui:build`。应用入口引入 `@hubtab/design/tokens.css`，组件自动关联各自样式。完整尺寸和状态见[设计规范](../design/spec/spec.md)。

| 尺寸 | 高度 | 图文按钮图标 | 独立图标 | 图标按钮圆角 |
|---|---:|---:|---:|---:|
| xxs | 24 | 16 | 16 | 4 |
| xs | 28 | 16 | 20 | 8 |
| sm | 32 | 20 | 20 | 8 |
| md | 36 | 20 | 20 | 8 |
| lg | 40 | 20 | 24 | 8 |

- `HubButton` 默认 md、filled，支持 filled、tonal、elevated、outlined、text。默认字重 normal，可用 `<strong>` 强调。通过 icon 和 trailingIcon 指定前后图标，图标所在侧减少 4px 留白。
- `HubIconButton` 默认 sm、standard，另支持 filled、tonal、outlined。label 同时提供无障碍名称和提示。可用 `:tooltip="false"` 关闭提示，`:icon-size` 单独调整图标。
- 两者共享 HubComponentSize，默认 type 为 button，支持 disabled 和原生按钮事件。旧图标按钮的 xs、sm、md 迁移为 xxs、xs、sm 可保持原尺寸。
- 旧 solid、soft、outline、ghost 分别迁移为 filled、tonal、outlined、text。颜色由变体决定，普通操作省略 tone，危险操作使用 danger。

```vue
<script setup lang="ts">
import { HubButton, HubIconButton } from '@hubtab/ui'
import { Plus, ChevronDown } from '@lucide/vue'
</script>

<template>
  <HubIconButton :icon="Plus" label="新增空间" size="xs" />
  <HubButton variant="tonal" :icon="Plus">新建分组</HubButton>
  <HubButton variant="outlined" :trailing-icon="ChevronDown">排序</HubButton>
  <HubButton variant="text">取消</HubButton>
  <HubButton tone="danger" type="submit">删除空间</HubButton>
</template>
```

## 命令

```bash
pnpm --filter @hubtab/ui compile
pnpm --filter @hubtab/ui build
```

- `compile`：只做类型检查。
- `build`：输出 ESM 入口和 `.d.ts` 类型声明。

构建产物在 `dist/`，不提交到 Git。

## 组件原则

构建时自动扫描 `src/components/*/index.ts` 作为独立入口，公共导出由 `src/index.ts` 手动维护。组件样式以静态 CSS 导入关联到对应模块，应用无需额外引入组件库样式。

- 基础视觉组件优先自己实现，例如 Button、IconButton、Badge、TextField。
- Dialog、DropdownMenu、Tooltip、Popover、Select 这类复杂交互组件可以按需使用 `reka-ui`。
- `reka-ui` 只作为内部实现细节，不从 `@hubtab/ui` 的公共入口导出。
- 新增组件时优先消费 `@hubtab/design` 的 CSS 变量、JS vars 和 SCSS helpers。
