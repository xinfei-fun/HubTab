# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Monorepo structure (pnpm workspace)

```
packages/
├── design/          @hubtab/design   — 设计令牌（SCSS maps → --hub-* CSS 变量）
├── ui/              @hubtab/ui       — 组件库（空壳，后续从扩展反哺）
├── extension/       @hubtab/extension — WXT 浏览器扩展
├── legal/           @hubtab/legal    — Cloudflare Pages（隐私/帮助/设计规范）
└── worker/          @hubtab/worker   — Cloudflare Worker（OG 抓取/截图）
```

Dependency chain: `design` ← `ui` ← `extension`

All commands below delegate via `pnpm --filter`. To run a command on a specific package: `pnpm --filter @hubtab/<name> <script>`.

## Commands

| Task | Command |
|------|------|
| Dev (Chrome) | `pnpm dev` |
| Dev (Firefox) | `pnpm dev:firefox` |
| Build | `pnpm build` |
| Build (Firefox) | `pnpm build:firefox` |
| Zip (Chrome) | `pnpm zip` |
| Zip (Firefox) | `pnpm zip:firefox` |
| Type check | `pnpm compile` |
| Design tokens | `pnpm design:tokens` |

All commands run at the workspace root and delegate to `@hubtab/extension` via `pnpm --filter`. There are no tests. Type checking (`pnpm compile`) is the only verification step before build.

## Tech stack

- **Framework**: WXT ^0.20 + Vue 3 (Composition API, `<script setup>`)
- **Styling**: SCSS (Dart Sass, package `sass`, not `node-sass`)
- **CSS reset**: `@csstools/normalize.css` in `style.css` — no `~` prefix (Vite doesn't support it)
- **Icons**: `@lucide/vue` (not `lucide-vue-next`)
- **UI primitives**: `reka-ui` (headless, v2.9+)
- **Utilities**: `@vueuse/core` (e.g. `useMagicKeys` for keyboard shortcuts)
- **Database**: Dexie.js (IndexedDB)
- **i18n**: `vue-i18n` (en default, zh-CN for Chinese browsers)
- **i18n (manifest)**: Chrome extension `_locales/` (`public/_locales/{en,zh_CN}/messages.json`) for manifest name/description — separate from vue-i18n runtime strings in `locales/`
- **Fonts**: System font stack (`-apple-system, ..., "Microsoft YaHei", ...`), no custom web fonts
- **Path alias**: `@/` maps to project root (auto-configured by WXT's tsconfig at `.wxt/tsconfig.json`)

## Design tokens

`legal/design/` contains a visual design spec:
- `spec.html` — visual design system reference (colors, spacing, components)
- `tokens.css` — generated CSS custom properties
- `gen-tokens.mjs` — token generation script (`pnpm design:tokens`)

Tokens are consumed via CSS custom properties. The `gen-tokens.mjs` script reads the spec and outputs `tokens.css`.

## Entry points (WXT convention-based routing)

- `entrypoints/background.ts` — Service Worker. On `action.onClicked`: collects all open tabs into a group in IndexedDB, then opens the dashboard in a pinned tab.
- `entrypoints/content.ts` — Content script on `*://*.google.com/*` (placeholder).
- `entrypoints/dashboard/` — **Unlisted page** (not a popup). Main UI. Build output: `/dashboard.html`.

### URL mapping gotcha

`entrypoints/dashboard/index.html` builds to `/dashboard.html` (not `/dashboard/index.html`). Reference in background: `browser.runtime.getURL('/dashboard.html')`.

### Popup removed — onClicked behavior

`wxt.config.ts` sets `manifest: { action: {} }` (no default_popup) so `browser.action.onClicked` fires in the background script.

## Component tree

```
dashboard/App.vue
├── aside/
│   ├── LogoBar.vue
│   ├── QuickNav.vue          (Overview / Recent / Favorites)
│   ├── CategoryList.vue      (All / Work / Personal / Study — dynamic)
│   └── UserBlock.vue         (commented out)
└── main/
    ├── head/
    │   ├── SearchBox.vue     (Combobox search, ⌘K shortcut)
    │   ├── ShareMenu.vue     (share trigger)
    │   ├── LocaleSwitcher.vue
    │   └── SyncStatus.vue    (syncing/synced/offline indicator)
    ├── content/
    │   ├── OverviewPanel.vue (stats, category distribution, trend chart, tag health)
    │   ├── EmptyListState.vue
    │   ├── TabList.vue       (v-for displayedGroups)
    │   ├── TabsCard.vue      (single group card — click selects → DetailPanel)
    │   └── DetailPanel.vue   (selected group: tab list + preview)
    └── footer/
        └── Footer.vue
```

Shared components in `components/`:
- `BrowserIcon.vue` — browser logo by sourceBrowser
- `SmartImage.vue` — image with OG/screenshot/fallback awareness
- `ImportDialog.vue` — import modal (text paste, URL title resolution, progress)
- `ShareDialog.vue` — share link generation with optional passcode

## Data layer

### IndexedDB schema (`composables/useDb.ts`)

Dexie database `hubtab` v1 with tables: `tabGroups`, `tabs`, `categories`, `pendingChanges`, `meta`.

Types in `types/index.ts`: `TabGroup`, `Tab`, `Category`, `PendingChange`, `OgData`, `ParsedTab`, `ParsedGroup`, `ParseResult`.

### Composables (module-level singletons, shared `shallowRef`)

| File | Role |
|------|------|
| `useDb.ts` | Dexie instance + table definitions |
| `useLiveQuery.ts` | Wraps Dexie `liveQuery` → Vue `shallowRef` for reactive IDB sync |
| `useTabGroups.ts` | Group CRUD, `activeNav`, `selectedGroupId`, counts, soft-delete |
| `useTabs.ts` | Tab CRUD, `getTabsByGroup`, `searchTabs` |
| `useCategories.ts` | Category CRUD, default seed (work/personal/study), icon map |
| `useSeed.ts` | Dev mock data — exposes `window.__seed__()` |
| `useBrowser.ts` | Browser detection via UA (`chrome`/`edge`/`firefox`/`other`) |
| `useI18n.ts` | vue-i18n setup, locale persistence in localStorage, `getCategoryDisplayName` |
| `usePagePreview.ts` | Two-phase preview: Phase 1 fetches headers → parses OG meta. If no OG, Phase 2 fetches screenshot via Cloudflare Puppeteer. LRU-capped caches (200 OG, 50 screenshots). |
| `useFeedbackUrl.ts` | Builds Tally form URL with browser/OS/version diagnostic params |
| `useExportImport.ts` | HTML export (browse view + text view tabs), text import parsing (`url | title` format, blank lines separate groups) |
| `useShare.ts` | POST to `hubtab.hubgpt.cc/api/share`, generates shareable URL with optional passcode |

### Composable singleton pattern (critical architectural convention)

Each composable file creates module-level reactive state (via `ref`, `shallowRef`, or `useLiveQuery`) **outside** the exported function. The exported function returns references to this shared state. Components import the composable and call it to get the same singleton references.

```
// Module scope: one Dexie instance, one live query, shared by all components
const db = new HubTabDb()
const allGroups = useLiveQuery(() => db.tabGroups.filter(...).toArray())

export function useTabGroups() {
  // Returns references to module-level state
  return { allGroups, addGroup, removeGroup, ... }
}
```

This means every component that calls `useTabGroups()` shares the same reactive data. It is NOT a factory — calling it does not create new state. The `useLiveQuery` wrapper subscribes to Dexie's `liveQuery()` once at module load and pushes changes into the `shallowRef`.

### Seed data during development

Open Dashboard → F12 console → `__seed__()`. Inserts 5 groups (24 tabs with real favicons) across work/personal/study. Idempotent: skips if `tabGroups` table is non-empty.

## Cloudflare Worker (`packages/worker/`)

Deployed at `worker.hubtab.hubgpt.cc`. Three modes via `?mode=` query param:
- **`headers`** — Fetches page HTML (for OG meta extraction). 8s timeout, Range request for first 128KB.
- **`title`** — Extracts `<title>` or `og:title`/`twitter:title` from HTML. Private/local IPs blocked.
- **`screenshot`** — Launches Puppeteer (`@cloudflare/puppeteer`), takes 1024×576 viewport screenshot, returns base64 PNG. Used as Phase 2 fallback when a page has no OG data.

All responses cached via Cloudflare Cache API. Deployed with `wrangler`.

## Import/Export text format

Import uses a plain-text format parsed by `parseImportText()`:
- Each line: `url | title` (pipe-separated, title is optional)
- Lines starting with `#` are comments (group name headers in export, ignored on import)
- Blank lines separate groups (when mode is `create-groups`)
- Only `http://` and `https://` URLs are accepted

Export generates a self-contained HTML file with two tabs: Browse (rendered link cards) and Text (copyable text in the import format).

## Background script behavior

On extension icon click (`action.onClicked`):
1. Queries all tabs in the current window
2. Filters out internal pages (`chrome://`, `edge://`, `file://`, etc.) and the dashboard itself
3. Preserves native Chrome tab group metadata (`browserGroupId`, `browserGroupTitle`, `browserGroupColor`, `browserGroupCollapsed`) so groups can be restored via `openGroupAsNative()`
4. Creates one `TabGroup` + N `Tab` records in a single Dexie transaction
5. Closes collected tabs, then focuses (or creates) the dashboard pinned tab

On install: auto-opens the dashboard as a pinned tab.

## Reka UI portal styling trap

`SelectPortal` / `ComboboxPortal` teleport content to `<body>`. Scoped CSS won't reach teleported content. Put portal styles in a sibling `<style lang="scss">` block (without `scoped`).

## Conventions

- All components use `<script setup>` (no Options API)
- Component names declared via `defineOptions({ name: '...' })`
- Components imported via relative path, default import
- SCSS: `<style scoped lang="scss">` with nesting
- Soft-delete pattern: set `deletedAt` timestamp instead of removing rows
- IDs generated client-side with `crypto.randomUUID()`
- Data flow: composable singleton → `shallowRef` → `liveQuery` auto-sync → components import directly

## Other directories

- `store-assets/` — Chrome Web Store promotional images (screenshots, tiles, marquee) — inside `packages/extension/`
- `.wxt/` — Auto-generated by `wxt prepare` (runs on `postinstall`): TypeScript config, global type declarations, and import paths — inside `packages/extension/`
- `legal/` — Moved to `packages/legal/` (Cloudflare Pages, deploys privacy/help/design pages)
