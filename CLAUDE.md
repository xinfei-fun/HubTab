# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

| Task | Command |
|------|------|
| Dev (Chrome) | `pnpm dev` |
| Dev (Firefox) | `pnpm dev:firefox` |
| Build | `pnpm build` |
| Build (Firefox) | `pnpm build:firefox` |
| Type check | `pnpm compile` |

## Tech stack

- **Framework**: WXT ^0.20 + Vue 3 (Composition API, `<script setup>`)
- **Styling**: SCSS (Dart Sass, package `sass`, not `node-sass`)
- **CSS reset**: `@csstools/normalize.css` in `style.css` — no `~` prefix (Vite doesn't support it)
- **Icons**: `@lucide/vue` (not `lucide-vue-next`)
- **UI primitives**: `reka-ui` (headless, v2.9+)
- **Utilities**: `@vueuse/core` (e.g. `useMagicKeys` for keyboard shortcuts)
- **Database**: Dexie.js (IndexedDB)
- **i18n**: `vue-i18n` (en default, zh-CN for Chinese browsers)
- **Fonts**: System font stack (`-apple-system, ..., "Microsoft YaHei", ...`), no custom web fonts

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
    │   └── LocaleSwitcher.vue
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
| `useExportImport.ts` | HTML export (browse view + text view tabs), text import parsing (`url | title` format, blank lines separate groups) |
| `useShare.ts` | POST to `hubtab.hubgpt.cc/api/share`, generates shareable URL with optional passcode |

### Seed data during development

Open Dashboard → F12 console → `__seed__()`. Inserts 5 groups (24 tabs with real favicons) across work/personal/study. Idempotent: skips if `tabGroups` table is non-empty.

## Cloudflare Worker (`worker/`)

Deployed at `worker.hubtab.hubgpt.cc`. Three modes via `?mode=` query param:
- **`headers`** — Fetches page HTML (for OG meta extraction). 8s timeout, Range request for first 128KB.
- **`title`** — Extracts `<title>` or `og:title`/`twitter:title` from HTML. Private/local IPs blocked.
- **`screenshot`** — Launches Puppeteer (`@cloudflare/puppeteer`), takes 1024×576 viewport screenshot, returns base64 PNG. Used as Phase 2 fallback when a page has no OG data.

All responses cached via Cloudflare Cache API. Deployed with `wrangler`.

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
