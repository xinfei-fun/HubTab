# Chrome Web Store Screenshot Guide

Chrome Web Store requires at least 1 screenshot (1280x800 or 640x400). Recommend 4-6 screenshots to showcase the product effectively.

## Recommended Screenshots

### 1. Overview Dashboard
**What to show:** The main dashboard with stats cards (total tabs, new this week), Top 5 Sites bar chart, Category Distribution donut chart, and 7-Day Trend chart.
**How to capture:** After running `__seed__()` in dev console to populate demo data.
**Key visual:** Charts and stats — shows this is more than a simple tab list.

### 2. Tab List — All Groups View
**What to show:** The main content area with multiple tab group cards, each showing favicons, group titles, tab counts, and timestamps.
**How to capture:** Navigate to "All" category after seeding data.
**Key visual:** Clean card-based layout with favicon rows.

### 3. Detail Panel with Preview
**What to show:** A selected tab group with the right detail panel open — showing the OG preview card (or screenshot fallback) of the currently selected tab.
**How to capture:** Click any tab group card, then click a tab within it to trigger preview loading.
**Key visual:** The two-panel layout (list + preview) demonstrates the browsing experience.

### 4. Full-Text Search
**What to show:** The search box with dropdown results visible — showing favicons, titles, and URLs matching the query.
**How to capture:** Press Ctrl+K / Cmd+K, type a search term, capture with the dropdown open.
**Key visual:** Instant search with rich results.

### 5. Share Dialog
**What to show:** The share dialog with a generated link, passcode toggle enabled, and the "Link expires in 30 days" note visible.
**How to capture:** Click Share in the header menu → "Generate Share Link".
**Key visual:** Demonstrates the sharing capability and passcode security.

### 6. Import Dialog
**What to show:** The import dialog in "Create Groups" mode with pasted sample data, showing validation results (green check marks).
**How to capture:** Click Import in the header menu, paste a few sample URLs, observe validation results.
**Key visual:** Shows the data portability and smart parsing features.

## Screenshot Specs

- **Resolution:** 1280x800 px (recommended) or 640x400 px (minimum)
- **Format:** PNG or JPEG
- **Chrome DevTools:** Use the Device Toolbar to capture at exact dimensions
- **Seed data:** Run `__seed__()` in the browser console to populate the dashboard with demo content before capturing
- **Language:** Take screenshots with the Chinese UI (default) — or take both Chinese and English versions if targeting both markets

## Quick Dev Setup for Screenshots

```bash
pnpm dev
# Open chrome://extensions, load unpacked from .output/chrome-mv3-dev
# Click the extension icon to trigger tab collection, OR open dashboard.html directly
# In dashboard: F12 → console → __seed__() to populate demo data
```
