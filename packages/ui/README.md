# @hubtab/ui

HubTab 的 Vue 组件库包。目前提供 `HubButton`、`HubIconButton` 和 `HubTooltip`。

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

## 图标按钮

扩展通过 `@hubtab/ui` 引入构建后的组件，组件自动引入各自样式，应用入口只需加载 `@hubtab/design/tokens.css`。首次启动扩展前及修改组件后，在仓库根目录执行 `pnpm ui:build`。

```vue
<HubIconButton :icon="Plus" :label="t('category.addSpace')" size="sm" />
```

| 尺寸 | 图标 | 点击区域 | 圆角 |
|---|---|---|---|
| xs | 16px | 24 × 24px | 4px |
| sm | 20px | 28 × 28px | 8px |
| md（默认） | 20px | 32 × 32px | 8px |

`label` 同时提供无障碍名称和提示文字。可用 `:tooltip="false"` 关闭提示，用 `:icon-size` 单独调整图标。按钮默认为 `type="button"`，原生事件和属性透传到按钮。

## 公共入口

TypeScript:

```ts
import { HubButton } from "@hubtab/ui";

import type {
  HubComponentSize,
  HubComponentTone,
  HubComponentVariant,
} from "@hubtab/ui";
```

Vue:

```vue
<script setup lang="ts">
import { HubButton } from "@hubtab/ui";
</script>

<template>
  <HubButton tone="primary">
    Save changes
  </HubButton>
</template>
```

SCSS:

```scss
@use "@hubtab/design/utils/helper" as hub;

.surface {
  background: hub.color(surface);
  border-radius: hub.corner(medium);
}
```

## 命令

```bash
pnpm --filter @hubtab/ui compile
pnpm --filter @hubtab/ui build
```

- `compile`：只做类型检查。
- `build`：输出 ESM 入口和 `.d.ts` 类型声明。

构建产物在 `dist/`，不提交到 Git。

## Button 样板

`HubButton` 展示了一个组件起手时要处理的几件事：

- 用 `<script setup lang="ts">` 定义 props。
- props 只表达产品语义，例如 `size`、`tone`、`variant`。
- 样式通过 `@hubtab/design/utils/helper` 使用 `@hubtab/design` token。
- 组件从 `components/Button/index.ts` 导出，再由 `src/index.ts` 统一公开。

```vue
<HubButton>Default</HubButton>
<HubButton tone="primary">Primary</HubButton>
<HubButton tone="danger" variant="soft">Delete</HubButton>
<HubButton variant="ghost" size="sm">Cancel</HubButton>
```

## 组件原则

构建时自动扫描 `src/components/*/index.ts` 作为独立入口，公共导出由 `src/index.ts` 手动维护。组件样式以静态 CSS 导入关联到对应模块，应用无需额外引入组件库样式。

- 基础视觉组件优先自己实现，例如 Button、IconButton、Badge、TextField。
- Dialog、DropdownMenu、Tooltip、Popover、Select 这类复杂交互组件可以按需使用 `reka-ui`。
- `reka-ui` 只作为内部实现细节，不从 `@hubtab/ui` 的公共入口导出。
- 新增组件时优先消费 `@hubtab/design` 的 CSS 变量、JS vars 和 SCSS helpers。
