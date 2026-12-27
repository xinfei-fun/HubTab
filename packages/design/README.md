# @hubtab/design

## 工作空间原型

直接用浏览器打开 [prototype/index.html](./prototype/index.html)。这是单页交互稿，使用本地样例数据和示意预览，刷新后复原。文件内保留亮色令牌快照，构建后会优先采用 `dist/tokens.css`。

- 在列表中悬浮浏览器组括号，查看组名。切换到网格后，点「构建工具」或数量展开，点同组任意卡片的组名收起。
- 勾选网站图标或组头拼盘进入多选。叠放卡片暂按只选封面网页处理。按 Esc 退出。
- 点击左栏空间旁的省略号修改名称和颜色。顶栏工具、右栏浏览器数据和账户区仅示意布局。

后续调整列表与网格交互时，优先更新这份原型。应用实现应复用设计令牌，预览图加载和缓存策略单独评估。

HubTab 的设计令牌包。它使用 Material 3 作为第一阶段参考生成器，但项目真正的令牌源是 `spec/tokens.scss`。

## 流水线

```text
ref/                  Material 3 参考产物
  ↓
spec/spec.html        设计令牌与控件规范预览
spec/tokens.scss      项目令牌源文件
  ↓
token.d/*.yaml        生成给 Terrazzo 使用的 DTCG 令牌
  ↓
dist/tokens.css       应用实际消费的 CSS 变量
```

## 文件职责

| 路径 | 职责 |
|------|------|
| `ref/gen-tokens.mjs` | 根据种子色生成 Material 3 参考文件。 |
| `ref/source-token.*` | M3 原始参考产物，只用于观察，不给产品代码引用。 |
| `spec/spec.html` | 设计令牌与控件规范预览。 |
| `spec/spec.md` | 最终给 agent 使用的项目设计规范。 |
| `spec/tokens.scss` | 人工可编辑的项目令牌源。改令牌优先改这里。 |
| `spec/gen-dtcg.mjs` | 从 `spec/tokens.scss` 生成 DTCG YAML。 |
| `utils/_helper.scss` | 给组件 SCSS 使用的 authoring helper。 |
| `token.d/*.yaml` | 生成的 Terrazzo 输入文件，不手改。 |
| `terrazzo.config.ts` | Terrazzo 输出 CSS 的配置。 |
| `dist/tokens.css` | 应用消费的最终 CSS 变量。 |

## 命令

```bash
pnpm --filter @hubtab/design ref
pnpm --filter @hubtab/design tokens
pnpm --filter @hubtab/design build
pnpm --filter @hubtab/design all
```

- `ref`：刷新 Material 3 参考产物。
- `tokens`：把项目 Sass 源转换为 DTCG YAML。
- `build`：把 DTCG 令牌转换为 `dist/tokens.css`。
- `all`：按 `ref -> tokens -> build` 顺序完整执行流水线。

## 编辑规则

- 改项目令牌时编辑 `spec/tokens.scss`。
- 不要手改 `token.d/*.yaml` 或 `dist/tokens.css`。
- 语义色应使用 `tone(palette, tone)` 表达；只有明确的项目偏移才允许写成 override。
- `spec/spec.html` 的控件尺寸示例读取 `dist/tokens.css`。
- 应用和组件只引用 `dist/tokens.css`。
- 组件 SCSS 可以 `@use "@hubtab/design/utils/helper" as helper;`，但 helper 输出的仍然是 CSS 变量。

## 令牌模型

M3 的色彩 primitive 是 tone 坐标，不是每组等长的静态色板。HubTab 保留品牌色常用观察 tone，并为 neutral 额外加入 surface 系统需要的 tone。

项目最终 CSS 变量使用 `--hub-*` 命名，例如：

```css
--hub-color-role-primary
--hub-color-surface-container-low
--hub-type-body-medium-size
--hub-spacing-4
--hub-corner-medium
--hub-elevation-level-2
```

## SCSS 使用方式

组件包如果使用 SCSS，不要直接 import `spec/tokens.scss`。那个文件是项目令牌源，不是组件消费 API。

推荐写法：

```scss
@use "@hubtab/design/utils/helper" as helper;

.card {
  @include helper.type-style(body-medium);
  padding: helper.spacing(4);
  border-radius: helper.corner(medium);
  background: helper.color(surface-container);
  color: helper.color(content-on-surface);
}

.card:focus-visible {
  @include helper.focus-ring();
}
```

这些 helper 会编译成 `var(--hub-*)`，不会把颜色编译成静态 hex，因此亮暗主题仍由 `dist/tokens.css` 在运行时控制。

## 控件规范预览与 Cloudflare Pages

在仓库根目录运行 `pnpm --filter @hubtab/design all` 后，打开 [控件尺寸](./spec/spec.html#controls)。修改规范后运行 `pnpm --filter @hubtab/design preview:sync`，将页面和项目令牌同步到 `legal/design/spec.html` 与 `legal/design/hub-tokens.css`。原有 M3 参考样式由 `legal/design/tokens.css` 提供。

同步只更新本地文件。生产域名对应的 Cloudflare Pages 项目为 `hubtab`，生产分支为 `main`，发布根目录为 `legal/`。本地 `legal/wrangler.toml` 中的名称为 `hubtab-pages`，手动发布时需显式指定项目 `hubtab`。发布后访问[控件规范](https://hubtab.hubgpt.cc/design/spec#controls)。该目录还包含帮助、隐私和分享服务，部署前检查整站改动。
