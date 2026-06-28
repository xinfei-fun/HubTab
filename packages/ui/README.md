# @hubtab/ui

HubTab 的 Vue 组件库包。这个包目前只建立工程结构和公共边界，暂时不包含实际组件。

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
│   ├── components/       # 未来组件目录
│   ├── composables/      # 未来组件内部组合函数
│   ├── internal/         # 内部实现适配层，不作为公共 API
│   └── styles/
│       └── _index.scss   # SCSS 入口，转发 @hubtab/design helpers
├── vite.config.ts        # library build
├── tsconfig.json         # 类型检查
└── tsconfig.build.json   # 声明文件输出
```

## `.gitkeep`

Git 不会追踪空目录。`components/.gitkeep`、`composables/.gitkeep`、`internal/.gitkeep` 是空目录占位文件，用来把目录边界提交进仓库。

等对应目录里有真实文件后，可以删除这些 `.gitkeep`。

## 公共入口

TypeScript:

```ts
import type {
  HubComponentSize,
  HubComponentTone,
  HubComponentVariant,
} from "@hubtab/ui";
```

SCSS:

```scss
@use "@hubtab/ui/styles" as hub;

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

## 组件原则

- 基础视觉组件优先自己实现，例如 Button、IconButton、Badge、TextField。
- Dialog、DropdownMenu、Tooltip、Popover、Select 这类复杂交互组件可以按需使用 `reka-ui`。
- `reka-ui` 只作为内部实现细节，不从 `@hubtab/ui` 的公共入口导出。
- 新增组件时优先消费 `@hubtab/design` 的 CSS 变量、JS vars 和 SCSS helpers。
