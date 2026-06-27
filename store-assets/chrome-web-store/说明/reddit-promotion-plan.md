# HubTab Reddit 推广执行方案

目的：把 HubTab 推广到 Reddit 上适合浏览器插件、生产力工具、独立项目的社区，获取真实用户反馈和第一批安装用户。

核心做法：不要硬广。用“我也有标签页焦虑，所以做了一个本地优先的标签页收纳工具”的真实开发者叙事切入。

## 1. 一句话定位

英文主定位：

> I built a local-first Chrome extension that saves and closes all tabs in the current window, keeps native tab groups, and lets you search, restore, export, or share them later.

中文理解：

> 我做了一个本地优先的浏览器标签页收纳工具。打开太多标签但又不敢关时，点一下，把当前窗口保存成组并关闭原标签，之后可以搜索、恢复、导出或分享。

更短的 Reddit 记忆点：

> A panic button for tab overload.

中文理解：

> 标签页爆炸时的一键收纳按钮。

## 2. 主打卖点

发帖时优先讲这 5 个点：

1. One-click save and close
   - 点击插件图标，保存当前窗口所有可收纳标签，并关闭原标签。

2. Local-first by default
   - 标签数据默认存在浏览器本地 IndexedDB。
   - 不需要账号。
   - 只有主动分享或加载预览时才会请求后端。

3. Native tab group restore
   - 保存 Chrome 原生标签组的标题、颜色、折叠状态。
   - 重新打开时尽量恢复原结构。

4. Search and restore
   - 支持 Ctrl+K / Cmd+K 搜索已收纳标签。
   - 可以恢复单个标签组或批量打开。

5. Export and share
   - 可导出离线 HTML 备份。
   - 可生成分享链接，支持 4 位访问码，30 天过期。

不要第一屏就讲 dashboard 图表。图表是辅助卖点，不是 Reddit 用户最在意的痛点。

## 3. 推荐投放社区

按这个顺序来，不要同一天群发。

| 优先级 | Subreddit | 目的 | 发帖角度 |
|---|---|---|---|
| P0 | r/SideProject | 第一波反馈 | 独立开发者做了一个解决自己痛点的小工具 |
| P0 | r/chrome_extensions | 精准用户 | 发布 Chrome 扩展，求功能和权限反馈 |
| P1 | r/productivity | 生产力用户 | 讨论如何处理 tab overload，不要像广告 |
| P1 | r/browsers | 浏览器用户 | 讨论标签页管理工作流 |
| P2 | r/vuejs | 技术反馈 | WXT + Vue 3 + IndexedDB 扩展开发复盘 |
| P2 | r/webdev | 技术曝光 | 做浏览器扩展时如何处理本地存储和隐私边界 |

暂时不推荐：

| Subreddit | 原因 |
|---|---|
| r/selfhosted | HubTab 目前不是自托管项目，容易被认为不相关 |
| r/opensource | 除非项目已开源，否则不适合 |
| r/chrome | 社区较泛，容易被当广告删帖 |

## 4. 发帖节奏

建议 10 天执行，不要密集刷屏。

| 时间 | 动作 |
|---|---|
| Day 1 | 发 r/SideProject |
| Day 3 | 发 r/chrome_extensions |
| Day 5 或 Day 6 | 发 r/productivity |
| Day 8 | 发 r/vuejs 或 r/webdev 技术复盘 |
| Day 10 | 根据评论整理 FAQ，更新商店文案或 README |

每发一个帖子后，至少预留 24 小时回复评论。Reddit 上回复质量比发帖数量更重要。

## 5. 发帖前检查

每次发帖前确认：

- 已阅读对应 subreddit 的规则。
- 标题没有夸张词，例如 best、ultimate、revolutionary。
- 正文开头说明自己是作者。
- 帖子里有一个明确问题，请大家反馈。
- 不要让朋友集中点赞或评论。
- 不要复制粘贴同一篇到多个社区。
- 链接放在正文后半部分，不要一上来就甩链接。
- 准备好 2-4 张真实截图。

可用截图目录：

- `store-assets/chrome-web-store/内容截图-不出血/dashboard.png`
- `store-assets/chrome-web-store/内容截图-不出血/search.png`
- `store-assets/chrome-web-store/内容截图-不出血/restore.png`
- `store-assets/chrome-web-store/内容截图-不出血/share.png`
- `store-assets/chrome-web-store/内容截图-不出血/import.png`

可用商店文案：

- `store-assets/chrome-web-store/说明/listing-en.md`

## 6. 首发帖：r/SideProject

标题候选：

```text
I built a local-first Chrome extension because I kept having 80+ tabs open
```

备选标题：

```text
I made a panic button for tab overload
```

正文模板：

```md
I have a bad habit of keeping dozens of tabs open because I’m afraid I’ll lose context.

So I built HubTab, a small Chrome extension that saves all tabs in the current window into a group, closes the original tabs, and lets me search or restore them later.

What it does:

- Save and close all tabs in the current window with one click
- Preserve Chrome native tab group titles, colors, and collapsed states
- Search saved tabs with Ctrl/Cmd + K
- Export saved groups as an offline HTML file
- Share a group with an optional 4-digit passcode
- Store tab data locally by default

I’m especially looking for feedback on the “save then close” behavior.

Is that too aggressive, or exactly what a tab hoarder needs?

Chrome Web Store: [https://chromewebstore.google.com/detail/hubtab/idclfdleipndofglkmfbcmihgpbadgee]

Help / screenshots: https://hubtab.hubgpt.cc/help.html
```

评论区置顶或第一条回复：

```md
I’m the maker. A few notes on privacy:

- No account required
- Saved tabs are stored locally in the browser by default
- Share links are only created when you explicitly use the share feature
- Export works as an offline HTML backup

Happy to answer questions or hear what would make this useful for your workflow.
```

## 7. 第二帖：r/chrome_extensions

标题候选：

```text
HubTab: save and close all tabs in a window, then search/restore them later
```

正文模板：

```md
Hi, I built a Chrome extension called HubTab and would love feedback from people who use or build extensions.

The idea is simple: when your current window has too many tabs, click the extension icon. HubTab saves the tabs as a group, closes the original tabs, and opens a dashboard where you can search, organize, export, share, or restore them later.

Key features:

- One-click save and close
- Chrome native tab group metadata preservation
- Ctrl/Cmd + K search
- Local IndexedDB storage by default
- Offline HTML export
- Optional share links with 4-digit passcode

Permissions:

- tabs: read tab titles/URLs, close saved tabs, reopen saved tabs
- tabGroups: preserve and restore native Chrome tab group metadata

It does not access browsing history, bookmarks, or cookies.

I’m looking for feedback on:

1. Is the permission explanation clear enough?
2. Would you expect “click extension icon” to close tabs after saving?
3. What would you compare this against?

Chrome Web Store: [paste link here]
Help page: https://hubtab.hubgpt.cc/help.html
```

## 8. 第三帖：r/productivity

注意：这个社区更容易反感广告。帖子要先讨论方法，再提工具。

标题候选：

```text
How do you deal with tab overload without losing context?
```

正文模板：

```md
I’m curious how people here deal with tab overload.

My pattern used to be:

- Open 30-80 tabs while researching
- Keep them open because I might need them later
- Browser gets slower
- Eventually dump everything into bookmarks and never find it again

I tried turning this into a workflow:

1. Save the current window as a tab group
2. Close the original tabs immediately
3. Search or restore the group only when needed
4. Export important groups as offline HTML backups

I ended up building a small Chrome extension around this workflow called HubTab, but I’m more interested in the workflow question:

Do you prefer saving tab sessions, using bookmarks, using read-it-later apps, or just forcing yourself to close things?

Tool, if anyone wants context: [paste link here]
```

评论区如果有人问工具细节，再补充功能。不要在正文里写太长功能列表。

## 9. 技术复盘帖：r/vuejs 或 r/webdev

标题候选：

```text
I built a Chrome extension dashboard with WXT, Vue 3, Dexie, and IndexedDB
```

正文模板：

```md
I recently built a Chrome extension called HubTab, and the interesting part was that it behaves more like a small local-first web app than a popup.

Stack:

- WXT
- Vue 3 with Composition API
- Dexie / IndexedDB
- SCSS
- Reka UI
- @lucide/vue

Architecture:

- background service worker listens to action.onClicked
- dashboard is an unlisted extension page, not a popup
- tab data is stored locally in IndexedDB
- Dexie liveQuery feeds Vue shallowRefs
- export generates offline HTML backups

One design decision: clicking the extension icon saves and closes all collectable tabs in the current window, then opens the dashboard in a pinned tab.

That turned out to be a better fit than a popup because the main interaction is reviewing and searching saved tab groups.

If anyone has built extension dashboards with WXT/Vue, I’d be curious how you handled:

1. local data migrations
2. browser permission explanations
3. cross-browser support
4. syncing vs staying local-first

Project/product context: [paste link here]
```

## 10. 回复评论话术

有人质疑“为什么要关闭标签”：

```text
That’s fair. The extension is intentionally opinionated: save means “get this window out of my way now.” I’m considering adding an option to save without closing if enough people expect that behavior.
```

有人问隐私：

```text
Saved tab data stays in the browser’s local IndexedDB by default. It only leaves the device if you explicitly create a share link or use page preview. No account is required.
```

有人问和 bookmarks 有什么区别：

```text
Bookmarks are usually long-term and manual. HubTab is closer to session capture: save the whole current window, preserve tab group structure, close the tabs, and restore/search later.
```

有人说 Chrome 已经有 tab groups：

```text
Chrome tab groups are great while the tabs are open. HubTab is for archiving the whole working context, closing it to free the browser, and restoring it later with group metadata preserved where possible.
```

有人要求 Firefox：

```text
The project is built with WXT, so Firefox support is possible. I’m prioritizing Chrome first and collecting feedback before expanding browser support.
```

有人说怕扩展权限：

```text
Totally understandable. The extension uses tabs to read the current window’s tab titles/URLs, close tabs after saving, and reopen them later. tabGroups is used to preserve Chrome native group metadata. It does not request history, bookmarks, or cookies.
```

## 11. 成功指标

不要只看 upvotes。建议记录这些：

| 指标 | 目标 |
|---|---|
| 有价值评论 | 每帖 5 条以上 |
| 安装转化 | 每帖带来 10-50 个安装即可 |
| 权限/隐私问题 | 收集反复出现的问题，更新商店文案 |
| 功能请求 | 记录被重复提到 2 次以上的请求 |
| 负面反馈 | 判断是定位问题、行为预期问题，还是文案没讲清楚 |

最值得关注的问题：

- 用户是否接受“保存后自动关闭标签”？
- 用户是否理解本地优先？
- 用户是否担心 tabs 权限？
- 用户是否想要 Firefox/Edge？
- 用户是否需要“只保存不关闭”的选项？
- 用户是否会用导出 HTML 备份？

## 12. 发完后要做什么

每次发帖后执行：

1. 前 2 小时尽快回复评论。
2. 记录所有高频问题。
3. 把隐私、权限、自动关闭行为相关问题补进 README 或商店文案。
4. 如果多人要求同一个功能，放入下一版计划。
5. 48 小时后再发下一个社区。

建议建一个简单记录表：

```text
Date:
Subreddit:
Post URL:
Title:
Upvotes:
Comments:
Installs before:
Installs after 24h:
Top feedback:
Next action:
```

## 13. 当前最该补的材料

发 Reddit 前建议补齐：

1. README
   - 现在 README 还是 WXT 模板，不适合用户点进来看。
   - 建议改成英文产品 README：What is HubTab / Features / Privacy / Permissions / Screenshots / Install。

2. 动图或短视频
   - 录一个 15 秒流程：
     1. 当前窗口很多标签
     2. 点击 HubTab 图标
     3. 标签保存并关闭
     4. dashboard 搜索恢复

3. 明确 Chrome Web Store 链接
   - 所有模板里的 `[paste link here]` 替换为真实商店链接。

## 14. 一键执行清单

按顺序做：

```text
1. 补 README 英文介绍
2. 准备 2-4 张截图或 15 秒 GIF
3. 替换模板里的 Chrome Web Store 链接
4. Day 1 发 r/SideProject
5. 回复评论并记录反馈
6. Day 3 发 r/chrome_extensions
7. 回复评论并记录反馈
8. Day 5/6 发 r/productivity
9. Day 8 发 r/vuejs 或 r/webdev 技术复盘
10. 汇总评论，更新商店文案、README、FAQ
```

