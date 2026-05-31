import { ref } from 'vue'
import { useTabGroups } from './useTabGroups'
import { useTabs } from './useTabs'
import { useCategories } from './useCategories'
import { useDb } from './useDb'
import { detectBrowser } from './useBrowser'
import type { ParseResult, ParsedGroup, ParsedTab } from '@/types'

const importDialogOpen = ref(false)
const importDialogCategoryId = ref<string | null>(null)
const importDialogGroupId = ref<string | null>(null)
const importDialogMode = ref<ImportMode>('create-groups')
const WORKER_URL = 'https://worker.hubtab.hubgpt.cc'

export type ImportMode = 'create-groups' | 'append-to-group'

export interface OpenImportDialogOptions {
  mode?: ImportMode
  categoryId?: string
  groupId?: string
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function getTimeStr(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function getDisplayTime(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function buildTextExport(groups: Array<{ tabs: Array<{ title: string; url: string; favicon: string }> }>): string {
  const blocks: string[] = []
  for (const g of groups) {
    if (g.tabs.length === 0) continue
    const lines = g.tabs.map(t => `${t.url} | ${t.title}`)
    blocks.push(lines.join('\n'))
  }
  return blocks.join('\n\n')
}

function buildExportHtml(
  title: string,
  stats: string,
  linkSections: Array<{ categoryName: string; tabs: Array<{ title: string; url: string; favicon: string }> }>,
  textExport: string,
  exportTime: string
): string {
  let linkHtml = ''
  for (const section of linkSections) {
    linkHtml += `<div class="section"><div class="section-title">${escapeHtml(section.categoryName)}</div>`
    for (const tab of section.tabs) {
      const faviconHtml = tab.favicon
        ? `<img class="favicon" src="${escapeHtml(tab.favicon)}" width="16" height="16" onerror="this.style.display='none'" />`
        : ''
      linkHtml += `<div class="link-row">${faviconHtml}<a class="link" href="${escapeHtml(tab.url)}" target="_blank">${escapeHtml(tab.title)}</a></div>`
    }
    linkHtml += '</div>'
  }

  const escapedText = textExport
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif;background:#f7f9fe;color:#1a202c;line-height:1.6}
  .container{max-width:960px;margin:0 auto;padding:32px 24px}
  .header{margin-bottom:24px}
  .header h1{font-size:24px;font-weight:700;color:#1372FD}
  .header .meta{font-size:14px;color:#718096;margin-top:8px;display:flex;justify-content:space-between;align-items:center}
  .header .export-time{color:#a0aec0;font-size:13px}
  .tabs{display:flex;align-items:center;gap:0;border-bottom:2px solid #e2e8f0;margin-bottom:24px}
  .tab{padding:10px 20px;font-size:14px;font-weight:500;color:#718096;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-2px;transition:all .15s;user-select:none}
  .tab:hover{color:#4a5568}
  .tab.active{color:#1372FD;border-bottom-color:#1372FD;font-weight:600}
  .copy-btn{position:absolute;top:8px;right:8px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:transparent;border:none;border-radius:6px;color:#94a3b8;cursor:pointer;transition:all .15s;z-index:1}
  .copy-btn:hover{color:#475569;background:#e2e8f0}
  .copy-btn.copied{color:#22c55e}
  .view{display:none}
  .view.active{display:block}
  .section{margin-bottom:20px}
  .section-title{font-size:15px;font-weight:600;color:#4a5568;margin-bottom:8px;padding:8px 12px;background:#fff;border-radius:8px;border:1px solid #e2e8f0}
  .link-row{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:13px}
  .link-row .favicon{flex:none;width:16px;height:16px;border-radius:2px}
  .link-row .link{color:#1372FD;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .link-row .link:hover{text-decoration:underline}
  .text-panel{background:#f1f3f5;border:1px solid #e2e8f0;border-radius:10px;position:relative}
  .text-panel pre{font-size:12px;font-family:"SF Mono","Cascadia Code","Fira Code","Consolas",monospace;color:#374151;white-space:pre;padding:16px 44px 16px 16px;margin:0;background:transparent;line-height:1.7}
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>HubTab</h1>
    <div class="meta">
      <span>${escapeHtml(stats)}</span>
      <span class="export-time">导出时间：${exportTime}</span>
    </div>
  </div>
  <div class="tabs">
    <div class="tab active" onclick="switchTab('links')">链接视图</div>
    <div class="tab" onclick="switchTab('text')">文本视图</div>
  </div>
  <div class="view active" id="view-links">${linkHtml}</div>
  <div class="view" id="view-text">
    <div class="text-panel">
      <button class="copy-btn" id="copy-btn" onclick="copyText()" title="复制全部文本" style="display:none">
        <svg id="copy-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5"/></svg>
        <svg id="check-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none"><polyline points="2.5 8 6 11.5 13.5 4"/></svg>
      </button>
      <pre>${escapedText}</pre>
    </div>
  </div>
</div>
<script>
  function switchTab(name) {
    var tabs = document.querySelectorAll('.tab');
    var views = document.querySelectorAll('.view');
    var copyBtn = document.getElementById('copy-btn');
    tabs.forEach(function(t) { t.classList.remove('active'); });
    views.forEach(function(v) { v.classList.remove('active'); });
    if (name === 'links') {
      tabs[0].classList.add('active');
      document.getElementById('view-links').classList.add('active');
      copyBtn.style.display = 'none';
    } else {
      tabs[1].classList.add('active');
      document.getElementById('view-text').classList.add('active');
      copyBtn.style.display = 'flex';
    }
  }
  function copyText() {
    var pre = document.querySelector('pre');
    var btn = document.getElementById('copy-btn');
    var copyIcon = document.getElementById('copy-icon');
    var checkIcon = document.getElementById('check-icon');
    navigator.clipboard.writeText(pre.textContent || '').then(function() {
      copyIcon.style.display = 'none';
      checkIcon.style.display = 'block';
      btn.classList.add('copied');
      setTimeout(function() { copyIcon.style.display = 'block'; checkIcon.style.display = 'none'; btn.classList.remove('copied'); }, 2000);
    }, function() {
      var range = document.createRange();
      range.selectNodeContents(pre);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
      copyIcon.style.display = 'none';
      checkIcon.style.display = 'block';
      btn.classList.add('copied');
      setTimeout(function() { copyIcon.style.display = 'block'; checkIcon.style.display = 'none'; btn.classList.remove('copied'); }, 2000);
    });
  }
</` + `script>
</body>
</html>`
}

function triggerDownload(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function getFallbackTitle(url: URL): string {
  return url.hostname.replace(/^www\./, '')
}

export function parseImportText(text: string, mode: ImportMode = 'create-groups'): ParseResult {
  const lines = text.split('\n')
  const groups: ParsedGroup[] = []
  const errors: Array<{ line: number; text: string; reason: string }> = []
  const warnings: Array<{ line: number; text: string; reason: string }> = []
  let currentTabs: ParsedTab[] = []

  function flushGroup() {
    if (currentTabs.length > 0) {
      groups.push({ tabs: [...currentTabs] })
      currentTabs = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim()
    if (raw.length === 0) {
      if (mode === 'create-groups') {
        flushGroup()
      }
      continue
    }

    const pipeIdx = raw.indexOf('|')
    const url = pipeIdx === -1 ? raw : raw.slice(0, pipeIdx).trim()
    const inputTitle = pipeIdx === -1 ? '' : raw.slice(pipeIdx + 1).trim()

    if (!url) {
      errors.push({ line: i + 1, text: raw, reason: 'URL 不能为空' })
      continue
    }

    let parsedUrl: URL
    try {
      parsedUrl = new URL(url)
    } catch {
      errors.push({ line: i + 1, text: raw, reason: '无效的 URL' })
      continue
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      errors.push({ line: i + 1, text: raw, reason: '仅支持 http/https 协议' })
      continue
    }

    const fallbackTitle = getFallbackTitle(parsedUrl)
    const title = inputTitle || fallbackTitle
    if (!inputTitle) {
      warnings.push({ line: i + 1, text: raw, reason: `未填写标题，暂用 ${fallbackTitle}` })
    }

    currentTabs.push({
      title,
      url,
      favicon: '',
      domain: parsedUrl.hostname,
      line: i + 1,
      titleSource: inputTitle ? 'input' : 'domain',
    })
  }

  flushGroup()

  if (mode === 'append-to-group' && groups.length > 1) {
    const tabs = groups.flatMap(g => g.tabs)
    groups.splice(0, groups.length, { tabs })
  }

  return { groups, errors, warnings }
}

export async function resolveImportTitle(url: string): Promise<{ ok: boolean; title: string; reason?: string }> {
  try {
    const reqUrl = `${WORKER_URL}?mode=title&url=${encodeURIComponent(url)}`
    const res = await fetch(reqUrl)
    const data = await res.json()
    if (!res.ok || !data.ok || !data.title) {
      return { ok: false, title: '', reason: data.reason || data.error || '无法获取标题' }
    }
    return { ok: true, title: data.title }
  } catch {
    return { ok: false, title: '', reason: '标题服务暂不可用' }
  }
}

export function useExportImport() {
  const { allGroups } = useTabGroups()
  const { getTabsByGroup } = useTabs()
  const { list: categories } = useCategories()
  const db = useDb()

  function exportAll() {
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const catTabs = new Map<string, Array<{ title: string; url: string; favicon: string }>>()
    const textGroups: Array<{ tabs: Array<{ title: string; url: string; favicon: string }> }> = []

    for (const g of allGroups.value) {
      const catName = catMap.get(g.categoryId) || g.categoryId
      const tabs = getTabsByGroup(g.id).map(t => ({ title: t.title, url: t.url, favicon: t.favicon }))
      if (tabs.length === 0) continue

      textGroups.push({ tabs })
      if (!catTabs.has(catName)) catTabs.set(catName, [])
      catTabs.get(catName)!.push(...tabs)
    }

    const linkSections: Array<{ categoryName: string; tabs: Array<{ title: string; url: string; favicon: string }> }> = []
    for (const [catName, tabs] of catTabs) {
      linkSections.push({ categoryName: catName, tabs })
    }

    const textExport = buildTextExport(textGroups)
    const totalTabs = textGroups.reduce((sum, g) => sum + g.tabs.length, 0)
    const stats = `共 ${textGroups.length} 个分组 · ${totalTabs} 个标签`
    const timeStr = getTimeStr()
    const displayTime = getDisplayTime()
    const html = buildExportHtml('HubTab 导出', stats, linkSections, textExport, displayTime)
    triggerDownload(html, `hubtab-export-all-${timeStr}.html`)
  }

  function exportGroup(groupId: string) {
    const group = allGroups.value.find(g => g.id === groupId)
    if (!group) return
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const catName = catMap.get(group.categoryId) || group.categoryId
    const tabs = getTabsByGroup(groupId).map(t => ({ title: t.title, url: t.url, favicon: t.favicon }))
    if (tabs.length === 0) return

    const linkSections = [{ categoryName: catName, tabs }]
    const textGroups = [{ tabs }]
    const textExport = buildTextExport(textGroups)
    const stats = `1 个分组 · ${tabs.length} 个标签`
    const timeStr = getTimeStr()
    const displayTime = getDisplayTime()
    const html = buildExportHtml('HubTab 导出', stats, linkSections, textExport, displayTime)
    triggerDownload(html, `hubtab-export-group-${timeStr}.html`)
  }

  async function importAsGroups(groups: ParsedGroup[], categoryId: string): Promise<{ groupCount: number; tabCount: number }> {
    const now = Date.now()
    let groupCount = 0
    let tabCount = 0

    await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
      for (const g of groups) {
        if (g.tabs.length === 0) continue

        const groupId = crypto.randomUUID()
        const tabOrder: string[] = []
        const tabRecords = g.tabs.map((t, idx) => {
          const tabId = crypto.randomUUID()
          tabOrder.push(tabId)
          return {
            id: tabId,
            groupId,
            categoryId,
            title: t.title,
            url: t.url,
            domain: t.domain,
            favicon: t.favicon,
            sortOrder: idx,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
          }
        })

        await db.tabGroups.add({
          id: groupId,
          categoryId,
          isFavorite: false,
          sourceBrowser: detectBrowser(),
          tabOrder,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        })
        await db.tabs.bulkAdd(tabRecords)

        groupCount++
        tabCount += g.tabs.length
      }
    })

    return { groupCount, tabCount }
  }

  async function appendToGroup(groupId: string, groups: ParsedGroup[]): Promise<{ groupCount: number; tabCount: number }> {
    const group = await db.tabGroups.get(groupId)
    if (!group || group.deletedAt) throw new Error('target group not found')

    const tabs = groups.flatMap(g => g.tabs)
    if (tabs.length === 0) return { groupCount: 0, tabCount: 0 }

    const now = Date.now()
    const tabOrder = [...group.tabOrder]
    const startOrder = tabOrder.length
    const tabRecords = tabs.map((t, idx) => {
      const tabId = crypto.randomUUID()
      tabOrder.push(tabId)
      return {
        id: tabId,
        groupId,
        categoryId: group.categoryId,
        title: t.title,
        url: t.url,
        domain: t.domain,
        favicon: t.favicon,
        sortOrder: startOrder + idx,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      }
    })

    await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
      await db.tabs.bulkAdd(tabRecords)
      await db.tabGroups.update(groupId, { tabOrder, updatedAt: now })
    })

    return { groupCount: 0, tabCount: tabs.length }
  }

  async function importFromParsed(groups: ParsedGroup[], categoryId: string, groupId?: string): Promise<{ groupCount: number; tabCount: number }> {
    if (importDialogMode.value === 'append-to-group') {
      if (!groupId) throw new Error('missing target group')
      return appendToGroup(groupId, groups)
    }
    return importAsGroups(groups, categoryId)
  }

  function openImportDialog(options?: string | OpenImportDialogOptions) {
    const normalized = typeof options === 'string'
      ? { mode: 'append-to-group' as ImportMode, groupId: options }
      : options ?? {}
    importDialogMode.value = normalized.mode ?? 'create-groups'
    importDialogCategoryId.value = normalized.categoryId ?? null
    importDialogGroupId.value = normalized.groupId ?? null
    importDialogOpen.value = true
  }

  return {
    exportAll,
    exportGroup,
    parseImportText,
    resolveImportTitle,
    importFromParsed,
    openImportDialog,
    importDialogOpen,
    importDialogCategoryId,
    importDialogGroupId,
    importDialogMode,
  }
}
