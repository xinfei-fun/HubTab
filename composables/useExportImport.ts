import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTabGroups } from './useTabGroups'
import { useTabs } from './useTabs'
import { useCategories } from './useCategories'
import { useDb } from './useDb'
import { detectBrowser } from './useBrowser'
import type { ParseResult, ParsedGroup, ParsedTab } from '@/types'

let t: ReturnType<typeof useI18n>['t'] | null = null

const importDialogOpen = ref(false)
const importDialogCategoryId = ref<string | null>(null)
const importDialogGroupId = ref<string | null>(null)
const importDialogMode = ref<ImportMode>('create-groups')
const WORKER_URL = 'https://worker.hubtab.hubgpt.cc'
const PLACEHOLDER = "data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3E%3Crect%20fill=%27%23e2e8f0%27%20width=%2716%27%20height=%2716%27%20rx=%272%27/%3E%3C/svg%3E"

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

interface ExportTab {
  title: string
  url: string
  favicon: string
  domain: string
}

interface ExportGroup {
  createdAt: number
  tabs: ExportTab[]
}

interface ExportSection {
  categoryName: string
  groups: ExportGroup[]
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

function formatGroupDate(ts: number): string {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function buildTextExport(sections: ExportSection[]): string {
  const blocks: string[] = []
  for (const sec of sections) {
    for (const g of sec.groups) {
      if (g.tabs.length === 0) continue
      const header = `# ${sec.categoryName} · ${formatGroupDate(g.createdAt)}`
      const lines = g.tabs.map(t => `${t.url} | ${t.title}`)
      blocks.push(header + '\n' + lines.join('\n'))
    }
  }
  return blocks.join('\n\n')
}

function buildExportHtml(
  title: string,
  stats: string,
  sections: ExportSection[],
  textExport: string,
  exportTime: string
): string {
  function renderTabRow(tab: ExportTab): string {
    const domain = escapeHtml(tab.domain || '')
    const gs2 = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    const src = tab.favicon ? escapeHtml(tab.favicon) : gs2
    const faviconIsS2 = tab.favicon && tab.favicon.includes('google.com/s2/favicons')
    const onerror = tab.favicon && !faviconIsS2
      ? ` onerror="if(!this.t){this.t=1;this.src='${gs2}'}else{this.src='${PLACEHOLDER}'}"`
      : ` onerror="this.src='${PLACEHOLDER}'"`
    return `<a class="link-row" href="${escapeHtml(tab.url)}" target="_blank" rel="noopener"><img class="favicon" src="${src}" width="16" height="16"${onerror} /><span class="link-main"><span class="link-title">${escapeHtml(tab.title)}</span><span class="link-url">${escapeHtml(tab.url)}</span></span></a>`
  }

  let linkHtml = ''
  for (const sec of sections) {
    linkHtml += `<section class="section"><div class="section-title"><span>${escapeHtml(sec.categoryName)}</span><strong>${sec.groups.length} groups · ${sec.groups.reduce((s, g) => s + g.tabs.length, 0)} tabs</strong></div>`
    for (const g of sec.groups) {
      linkHtml += `<div class="group-block"><div class="group-header"><span>${formatGroupDate(g.createdAt)}</span><strong>${g.tabs.length} tabs</strong></div>`
      linkHtml += g.tabs.map(renderTabRow).join('')
      linkHtml += '</div>'
    }
    linkHtml += '</section>'
  }

  const escapedText = textExport
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>${escapeHtml(title)}</title>
	<style>
	  *{margin:0;padding:0;box-sizing:border-box}
	  html{overflow-y:scroll}
	  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif;background:#f5f7fb;color:#1a202c;line-height:1.6}
	  .container{max-width:1040px;margin:0 auto;padding:32px 24px 40px}
	  .shell{background:#fff;border:1px solid #edf0f3;border-radius:16px;box-shadow:0 16px 48px rgba(15,23,42,.08);overflow:hidden}
	  .header{padding:24px 28px;border-bottom:1px solid #edf0f3;background:linear-gradient(180deg,#fff,#fbfcff)}
	  .brand{display:flex;align-items:center;gap:10px}
	  .logo{width:30px;height:30px}
	  h1{font-size:22px;font-weight:750;color:#1a202c}
	  .meta{font-size:13px;color:#718096;margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
	  .export-time{color:#a0a8b8}
	  .tabs{height:54px;display:flex;align-items:flex-end;gap:4px;padding:0 24px;border-bottom:1px solid #e2e8f0;background:#fff}
	  .tab{height:42px;padding:0 18px;border:0;border-bottom:2px solid transparent;background:transparent;color:#718096;font-size:14px;font-weight:650;cursor:pointer;transition:color .15s,border-color .15s,background-color .15s;user-select:none}
	  .tab:hover{color:#4a5568;background:#f8fafc}
	  .tab.active{color:#1372FD;border-bottom-color:#1372FD;background:#fff}
	  .view{display:none;min-height:360px;padding:24px}
	  .view.active{display:block}
	  .section{margin-bottom:18px;border:1px solid #edf0f3;border-radius:12px;background:#fff;overflow:hidden}
	  .section-title{min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 14px;background:#fbfcfe;border-bottom:1px solid #edf0f3}
	  .section-title span{font-size:14px;font-weight:700;color:#4a5568}
	  .section-title strong{font-size:12px;font-weight:650;color:#a0a8b8}
		  .group-block{border-bottom:1px solid #edf0f3}
		  .group-block:last-child{border-bottom:0}
		  .group-header{min-height:38px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 14px;background:#fafbfd;border-bottom:1px solid #f1f5f9}
		  .group-header span{font-size:13px;font-weight:600;color:#718096}
		  .group-header strong{font-size:11px;font-weight:600;color:#b0b8c4}
	  .link-row{display:flex;align-items:center;gap:10px;min-height:46px;padding:9px 14px;text-decoration:none;border-bottom:1px solid #f1f5f9}
	  .link-row:last-child{border-bottom:0}
	  .link-row:hover{background:#f8fbff}
	  .favicon{flex:none;width:16px;height:16px;border-radius:3px}
	  .link-main{min-width:0;display:flex;flex-direction:column;gap:1px}
	  .link-title{font-size:13px;font-weight:600;color:#1372FD;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
	  .link-url{font-size:12px;color:#a0a8b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
	  .text-intro{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;color:#718096;font-size:13px}
	  .copy-btn{flex:none;height:34px;padding:0 12px;display:inline-flex;align-items:center;gap:7px;justify-content:center;background:#1372FD;border:none;border-radius:8px;color:#fff;cursor:pointer;font-size:13px;font-weight:650;transition:background .15s,color .15s;z-index:1}
	  .copy-btn:hover{background:#0d5edb}
	  .copy-btn.copied{background:#16a34a}
	  .text-panel{background:#0f172a;border:1px solid #1e293b;border-radius:12px;position:relative;overflow:hidden}
	  .text-panel pre{font-size:12px;font-family:"SF Mono","Cascadia Code","Fira Code","Consolas",monospace;color:#dbeafe;white-space:pre;padding:18px;margin:0;background:transparent;line-height:1.7}
	  @media (max-width:720px){.container{padding:18px 12px}.header{padding:20px}.view{padding:16px}.tabs{padding:0 16px}.meta{align-items:flex-start}.link-url{display:none}}
	</style>
	</head>
	<body>
	<div class="container">
	  <div class="shell">
	    <div class="header">
	      <div class="brand">
	        <svg class="logo" width="30" height="30" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="23" y="21" width="210" height="214" rx="45" fill="url(#paint0_linear_2034_174)"/><path d="M86 79C86 70.7157 92.7157 64 101 64H185C194.389 64 202 71.6112 202 81V155C202 162.18 196.18 168 189 168H86V79Z" fill="url(#paint1_linear_2034_174)"/><path d="M67 101C67 94.3726 72.3726 89 79 89H164C172.284 89 179 95.7157 179 104V175C179 181.627 173.627 187 167 187H67V101Z" fill="url(#paint2_linear_2034_174)"/><path d="M53 129C53 121.268 59.268 115 67 115H141C148.732 115 155 121.268 155 129V192C155 198.627 149.627 204 143 204H69C60.1634 204 53 196.837 53 188V129Z" fill="url(#paint3_linear_2034_174)"/><path opacity="0.9" d="M120 135C123.314 135 126 137.686 126 141V179C126 182.314 123.314 185 120 185C116.686 185 114 182.314 114 179V165H94V179C94 182.314 91.3137 185 88 185C84.6863 185 82 182.314 82 179V141C82 137.686 84.6863 135 88 135C91.3137 135 94 137.686 94 141V155H114V141C114 137.686 116.686 135 120 135Z" fill="#162034"/><defs><linearGradient id="paint0_linear_2034_174" x1="128" y1="21" x2="128" y2="235" gradientUnits="userSpaceOnUse"><stop stop-color="#07101F"/><stop offset="1" stop-color="#0B1521"/></linearGradient><linearGradient id="paint1_linear_2034_174" x1="86" y1="64" x2="202" y2="168" gradientUnits="userSpaceOnUse"><stop stop-color="#3244E3"/><stop offset="1" stop-color="#8C77D6"/></linearGradient><linearGradient id="paint2_linear_2034_174" x1="179" y1="92" x2="67" y2="187" gradientUnits="userSpaceOnUse"><stop stop-color="#2264F8"/><stop offset="1" stop-color="#2383F6"/></linearGradient><linearGradient id="paint3_linear_2034_174" x1="104" y1="115" x2="104" y2="204" gradientUnits="userSpaceOnUse"><stop stop-color="#FBFCFC"/><stop offset="1" stop-color="#F9F9FA"/></linearGradient></defs></svg>
	        <h1>HubTab Export</h1>
	      </div>
	      <div class="meta">
	        <span>${escapeHtml(stats)}</span>
	        <span class="export-time">Export time:${exportTime}</span>
	      </div>
	    </div>
	    <div class="tabs">
	      <button class="tab active" type="button" onclick="switchTab('links')">Browse</button>
	      <button class="tab" type="button" onclick="switchTab('text')">Text</button>
	    </div>
	    <div class="view active" id="view-links">${linkHtml}</div>
	    <div class="view" id="view-text">
	      <div class="text-intro">
	        <span>Copy the text below and paste it into HubTab to import. Lines starting with # are group names. Empty lines split into groups.</span>
	        <button class="copy-btn" id="copy-btn" onclick="copyText()" title="Copy all text">
	          <svg id="copy-icon" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5"/></svg>
	          <svg id="check-icon" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none"><polyline points="2.5 8 6 11.5 13.5 4"/></svg>
	          <span id="copy-label">Copy Text</span>
	        </button>
	      </div>
	      <div class="text-panel">
	        <pre>${escapedText}</pre>
	      </div>
	    </div>
	  </div>
	</div>
<script>
  function switchTab(name) {
	    var tabs = document.querySelectorAll('.tab');
	    var views = document.querySelectorAll('.view');
	    tabs.forEach(function(t) { t.classList.remove('active'); });
	    views.forEach(function(v) { v.classList.remove('active'); });
	    if (name === 'links') {
	      tabs[0].classList.add('active');
	      document.getElementById('view-links').classList.add('active');
	    } else {
	      tabs[1].classList.add('active');
	      document.getElementById('view-text').classList.add('active');
	    }
	  }
  function copyText() {
    var pre = document.querySelector('pre');
	    var btn = document.getElementById('copy-btn');
	    var copyIcon = document.getElementById('copy-icon');
	    var checkIcon = document.getElementById('check-icon');
	    var copyLabel = document.getElementById('copy-label');
	    navigator.clipboard.writeText(pre.textContent || '').then(function() {
	      copyIcon.style.display = 'none';
	      checkIcon.style.display = 'block';
	      copyLabel.textContent = 'Copied';
	      btn.classList.add('copied');
	      setTimeout(function() { copyIcon.style.display = 'block'; checkIcon.style.display = 'none'; copyLabel.textContent = 'Copy Text'; btn.classList.remove('copied'); }, 2000);
	    }, function() {
      var range = document.createRange();
      range.selectNodeContents(pre);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
	      copyIcon.style.display = 'none';
	      checkIcon.style.display = 'block';
	      copyLabel.textContent = 'Copied';
	      btn.classList.add('copied');
	      setTimeout(function() { copyIcon.style.display = 'block'; checkIcon.style.display = 'none'; copyLabel.textContent = 'Copy Text'; btn.classList.remove('copied'); }, 2000);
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

    if (raw.startsWith('#')) continue

    const pipeIdx = raw.indexOf('|')
    const url = pipeIdx === -1 ? raw : raw.slice(0, pipeIdx).trim()
    const inputTitle = pipeIdx === -1 ? '' : raw.slice(pipeIdx + 1).trim()

    if (!url) {
      errors.push({ line: i + 1, text: raw, reason: t?.('import.urlEmpty') ?? 'URL cannot be empty' })
      continue
    }

    let parsedUrl: URL
    try {
      parsedUrl = new URL(url)
    } catch {
      errors.push({ line: i + 1, text: raw, reason: t?.('import.urlInvalid') ?? 'Invalid URL' })
      continue
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      errors.push({ line: i + 1, text: raw, reason: t?.('import.protocolInvalid') ?? 'Only http/https allowed' })
      continue
    }

    const fallbackTitle = getFallbackTitle(parsedUrl)
    const title = inputTitle || fallbackTitle
    if (!inputTitle) {
      warnings.push({ line: i + 1, text: raw, reason: t?.('import.noTitle', { fallback: fallbackTitle }) ?? `No title, using ${fallbackTitle}` })
    }

    currentTabs.push({
      title,
      url,
      favicon: `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`,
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
      return { ok: false, title: '', reason: data.reason || data.error || (t?.('import.titleFailed') ?? 'Cannot fetch title') }
    }
    return { ok: true, title: data.title }
  } catch {
    return { ok: false, title: '', reason: t?.('import.titleServiceDown') ?? 'Title service unavailable' }
  }
}

export function useExportImport() {
  if (!t) {
    t = useI18n().t
  }
  const { allGroups } = useTabGroups()
  const { getTabsByGroup } = useTabs()
  const { list: categories } = useCategories()
  const db = useDb()

  function exportAll() {
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const catGroups = new Map<string, ExportGroup[]>()

    for (const g of allGroups.value) {
      const catName = catMap.get(g.categoryId) || g.categoryId
      const tabs = getTabsByGroup(g.id).map(t => ({ title: t.title, url: t.url, favicon: t.favicon, domain: t.domain }))
      if (tabs.length === 0) continue

      if (!catGroups.has(catName)) catGroups.set(catName, [])
      catGroups.get(catName)!.push({ createdAt: g.createdAt, tabs })
    }

    const sections: ExportSection[] = []
    for (const [catName, groups] of catGroups) {
      sections.push({ categoryName: catName, groups })
    }

    const textExport = buildTextExport(sections)
    const totalGroups = sections.reduce((s, sec) => s + sec.groups.length, 0)
    const totalTabs = sections.reduce((s, sec) => s + sec.groups.reduce((ss, g) => ss + g.tabs.length, 0), 0)
    const stats = `${totalGroups} groups · ${totalTabs} tabs`
    const timeStr = getTimeStr()
    const displayTime = getDisplayTime()
    const html = buildExportHtml('HubTab Export', stats, sections, textExport, displayTime)
    triggerDownload(html, `hubtab-export-all-${timeStr}.html`)
  }

  function exportGroup(groupId: string) {
    const group = allGroups.value.find(g => g.id === groupId)
    if (!group) return
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const catName = catMap.get(group.categoryId) || group.categoryId
    const tabs = getTabsByGroup(groupId).map(t => ({ title: t.title, url: t.url, favicon: t.favicon, domain: t.domain }))
    if (tabs.length === 0) return

    const sections: ExportSection[] = [{ categoryName: catName, groups: [{ createdAt: group.createdAt, tabs }] }]
    const textExport = buildTextExport(sections)
    const stats = `1 groups · ${tabs.length} tabs`
    const timeStr = getTimeStr()
    const displayTime = getDisplayTime()
    const html = buildExportHtml('HubTab Export', stats, sections, textExport, displayTime)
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
            browserGroupId: (t as any).browserGroupId ?? -1,
            browserGroupTitle: (t as any).browserGroupTitle ?? null,
            browserGroupColor: (t as any).browserGroupColor ?? null,
            browserGroupCollapsed: (t as any).browserGroupCollapsed ?? null,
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
        browserGroupId: (t as any).browserGroupId ?? -1,
        browserGroupTitle: (t as any).browserGroupTitle ?? null,
        browserGroupColor: (t as any).browserGroupColor ?? null,
        browserGroupCollapsed: (t as any).browserGroupCollapsed ?? null,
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
