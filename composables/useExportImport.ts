import { ref } from 'vue'
import { useTabGroups } from './useTabGroups'
import { useTabs } from './useTabs'
import { useCategories } from './useCategories'
import { useDb } from './useDb'
import { detectBrowser } from './useBrowser'
import type { ParseResult, ParsedGroup } from '@/types'

const importDialogOpen = ref(false)
const importDialogCategoryId = ref<string | null>(null)

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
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
  textExport: string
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

  const dateStr = new Date().toISOString().slice(0, 10)

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Microsoft YaHei",sans-serif;background:#f7f9fe;color:#1a202c;line-height:1.6}
  .container{max-width:1200px;margin:0 auto;padding:32px 24px}
  .header{margin-bottom:32px}
  .header h1{font-size:24px;font-weight:700;color:#1372FD}
  .header .meta{font-size:14px;color:#718096;margin-top:8px}
  .columns{display:flex;gap:24px}
  .col-left{flex:1;min-width:0}
  .col-right{width:380px;flex:none;position:sticky;top:24px;align-self:flex-start}
  .section{margin-bottom:20px}
  .section-title{font-size:15px;font-weight:600;color:#4a5568;margin-bottom:8px;padding:8px 12px;background:#fff;border-radius:8px;border:1px solid #e2e8f0}
  .link-row{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:13px}
  .link-row .favicon{flex:none;width:16px;height:16px;border-radius:2px}
  .link-row .link{color:#1372FD;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .link-row .link:hover{text-decoration:underline}
  .text-panel{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px}
  .text-panel pre{font-size:12px;font-family:"SF Mono","Cascadia Code","Fira Code",monospace;color:#4a5568;white-space:pre-wrap;word-break:break-all;margin-bottom:12px;max-height:500px;overflow-y:auto}
  .copy-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:#1372FD;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;transition:background .15s}
  .copy-btn:hover{background:#0d5edb}
  .copy-btn.copied{background:#22c55e}
  @media(max-width:768px){.columns{flex-direction:column}.col-right{width:100%}}
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>HubTab</h1>
    <div class="meta">${escapeHtml(stats)}</div>
  </div>
  <div class="columns">
    <div class="col-left">${linkHtml}</div>
    <div class="col-right">
      <div class="text-panel">
        <pre>${escapedText}</pre>
        <button class="copy-btn" onclick="copyText()">📋 一键复制</button>
      </div>
    </div>
  </div>
</div>
<script>
  function copyText() {
    var pre = document.querySelector('pre');
    var btn = document.querySelector('.copy-btn');
    navigator.clipboard.writeText(pre.textContent || '').then(function() {
      btn.textContent = '✅ 已复制';
      btn.classList.add('copied');
      setTimeout(function() { btn.textContent = '📋 一键复制'; btn.classList.remove('copied'); }, 2000);
    }, function() {
      var range = document.createRange();
      range.selectNodeContents(pre);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
      btn.textContent = '✅ 已复制';
      btn.classList.add('copied');
      setTimeout(function() { btn.textContent = '📋 一键复制'; btn.classList.remove('copied'); }, 2000);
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

export function parseImportText(text: string): ParseResult {
  const lines = text.split('\n')
  const groups: ParsedGroup[] = []
  const errors: Array<{ line: number; text: string; reason: string }> = []
  let currentTabs: Array<{ title: string; url: string; favicon: string; domain: string }> = []

  function flushGroup() {
    if (currentTabs.length > 0) {
      groups.push({ tabs: [...currentTabs] })
      currentTabs = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim()
    if (raw.length === 0) {
      flushGroup()
      continue
    }

    const pipeIdx = raw.indexOf('|')
    if (pipeIdx === -1) {
      errors.push({ line: i + 1, text: raw, reason: '格式错误，应为 "URL | 标题"' })
      continue
    }

    const url = raw.slice(0, pipeIdx).trim()
    const title = raw.slice(pipeIdx + 1).trim()

    if (!url) {
      errors.push({ line: i + 1, text: raw, reason: 'URL 不能为空' })
      continue
    }

    if (!title) {
      errors.push({ line: i + 1, text: raw, reason: '标题不能为空' })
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

    currentTabs.push({
      title,
      url,
      favicon: '',
      domain: parsedUrl.hostname,
    })
  }

  flushGroup()

  return { groups, errors }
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
    const dateStr = new Date().toISOString().slice(0, 10)
    const html = buildExportHtml('HubTab 导出', stats, linkSections, textExport)
    triggerDownload(html, `hubtab-export-${dateStr}.html`)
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
    const dateStr = new Date().toISOString().slice(0, 10)
    const html = buildExportHtml('HubTab 导出', stats, linkSections, textExport)
    triggerDownload(html, `hubtab-export-${dateStr}.html`)
  }

  async function importFromParsed(groups: ParsedGroup[], categoryId: string): Promise<{ groupCount: number; tabCount: number }> {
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

  function openImportDialog(categoryId?: string) {
    importDialogCategoryId.value = categoryId ?? null
    importDialogOpen.value = true
  }

  return {
    exportAll,
    exportGroup,
    parseImportText,
    importFromParsed,
    openImportDialog,
    importDialogOpen,
    importDialogCategoryId,
  }
}
