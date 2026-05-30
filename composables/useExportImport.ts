import { useTabGroups } from './useTabGroups'
import { useTabs } from './useTabs'
import { useCategories } from './useCategories'
import { useDb } from './useDb'
import { detectBrowser } from './useBrowser'

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function buildBookmarkHtml(
  groups: Array<{
    group: { id: string; createdAt: number; categoryId: string }
    tabs: Array<{ title: string; url: string; favicon: string }>
    categoryName: string
  }>,
  title: string
): string {
  const lines: string[] = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    `<TITLE>${escapeHtml(title)}</TITLE>`,
    `<H1>${escapeHtml(title)}</H1>`,
    '<DL><p>',
  ]

  const groupedByCategory = new Map<string, typeof groups>()
  for (const g of groups) {
    const key = g.categoryName
    if (!groupedByCategory.has(key)) groupedByCategory.set(key, [])
    groupedByCategory.get(key)!.push(g)
  }

  for (const [catName, catGroups] of groupedByCategory) {
    lines.push(`  <DT><H3>${escapeHtml(catName)}</H3>`)
    lines.push('  <DL><p>')
    for (const g of catGroups) {
      const d = new Date(g.group.createdAt)
      const dateStr = d.toISOString().slice(0, 10) + ' ' +
        String(d.getHours()).padStart(2, '0') + ':' +
        String(d.getMinutes()).padStart(2, '0')
      const groupTitle = dateStr + ' ' + catName
      lines.push(`    <DT><H3>${escapeHtml(groupTitle)}</H3>`)
      lines.push('    <DL><p>')
      for (const tab of g.tabs) {
        const iconAttr = tab.favicon ? ` ICON="${escapeHtml(tab.favicon)}"` : ''
        lines.push(
          `      <DT><A HREF="${escapeHtml(tab.url)}"${iconAttr}>${escapeHtml(tab.title)}</A>`
        )
      }
      lines.push('    </DL><p>')
    }
    lines.push('  </DL><p>')
  }

  lines.push('</DL><p>')
  return lines.join('\n')
}

function triggerDownload(html: string, filename: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function useExportImport() {
  const { allGroups } = useTabGroups()
  const { getTabsByGroup } = useTabs()
  const { list: categories } = useCategories()
  const db = useDb()

  function exportAll() {
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const data = allGroups.value.map(g => ({
      group: { id: g.id, createdAt: g.createdAt, categoryId: g.categoryId },
      tabs: getTabsByGroup(g.id).map(t => ({ title: t.title, url: t.url, favicon: t.favicon })),
      categoryName: catMap.get(g.categoryId) || g.categoryId,
    }))
    const html = buildBookmarkHtml(data, 'HubTab Export')
    triggerDownload(html, `hubtab-export-all-${new Date().toISOString().slice(0, 10)}.html`)
  }

  function exportGroup(groupId: string) {
    const group = allGroups.value.find(g => g.id === groupId)
    if (!group) return
    const catMap = new Map(categories.value.map(c => [c.id, c.name]))
    const tabs = getTabsByGroup(groupId)
    const data = [{
      group: { id: group.id, createdAt: group.createdAt, categoryId: group.categoryId },
      tabs: tabs.map(t => ({ title: t.title, url: t.url, favicon: t.favicon })),
      categoryName: catMap.get(group.categoryId) || group.categoryId,
    }]
    const html = buildBookmarkHtml(data, 'HubTab Export')
    const dateStr = new Date().toISOString().slice(0, 10)
    triggerDownload(html, `hubtab-export-group-${dateStr}.html`)
  }

  async function importBookmarks(file: File): Promise<boolean> {
    try {
      const text = await file.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(text, 'text/html')

      const now = Date.now()
      const catsToCreate: Array<{ id: string; name: string; icon: string }> = []
      const groupsToCreate: Array<{ id: string; categoryId: string; tabs: Array<{ title: string; url: string; favicon: string; domain: string }> }> = []
      const existingCats = new Map(categories.value.map(c => [c.name, c.id]))

      const rootDl = doc.querySelector('dl')
      if (!rootDl) return false

      const topFolders = rootDl.querySelectorAll(':scope > dt > h3')
      const existingSet = new Set<string>()

      if (topFolders.length > 0) {
        for (const h3 of topFolders) {
          const catName = h3.textContent?.trim() || '未分类'
          let catId = existingCats.get(catName)
          if (!catId && !existingSet.has(catName)) {
            catId = crypto.randomUUID()
            catsToCreate.push({ id: catId, name: catName, icon: 'default' })
            existingSet.add(catName)
          } else if (!catId) {
            catId = catsToCreate.find(c => c.name === catName)?.id || crypto.randomUUID()
          }

          const childDl = h3.parentElement?.nextElementSibling
          if (childDl?.tagName === 'DL') {
            const subFolders = childDl.querySelectorAll(':scope > dt > h3')
            if (subFolders.length > 0) {
              for (const subH3 of subFolders) {
                const groupName = subH3.textContent?.trim() || '导入的标签'
                const groupId = crypto.randomUUID()
                const tabs: Array<{ title: string; url: string; favicon: string; domain: string }> = []

                const tabDl = subH3.parentElement?.nextElementSibling
                if (tabDl?.tagName === 'DL') {
                  const links = tabDl.querySelectorAll(':scope > dt > a')
                  for (const link of links) {
                    const url = link.getAttribute('href') || ''
                    const title = link.textContent?.trim() || url
                    const favicon = link.getAttribute('icon') || ''
                    let domain = url
                    try {
                      domain = new URL(url).hostname
                    } catch { /* keep original */ }
                    tabs.push({ title, url, favicon, domain })
                  }
                }

                if (tabs.length > 0) {
                  groupsToCreate.push({ id: groupId, categoryId: catId!, tabs })
                }
              }
            } else {
              const groupId = crypto.randomUUID()
              const tabs: Array<{ title: string; url: string; favicon: string; domain: string }> = []
              const links = childDl.querySelectorAll(':scope > dt > a')
              for (const link of links) {
                const url = link.getAttribute('href') || ''
                const title = link.textContent?.trim() || url
                const favicon = link.getAttribute('icon') || ''
                let domain = url
                try {
                  domain = new URL(url).hostname
                } catch { /* keep original */ }
                tabs.push({ title, url, favicon, domain })
              }
              if (tabs.length > 0) {
                groupsToCreate.push({ id: groupId, categoryId: catId!, tabs })
              }
            }
          }
        }
      } else {
        const links = rootDl.querySelectorAll(':scope > dt > a')
        if (links.length > 0) {
          const groupId = crypto.randomUUID()
          const tabs: Array<{ title: string; url: string; favicon: string; domain: string }> = []
          for (const link of links) {
            const url = link.getAttribute('href') || ''
            const title = link.textContent?.trim() || url
            const favicon = link.getAttribute('icon') || ''
            let domain = url
            try {
              domain = new URL(url).hostname
            } catch { /* keep original */ }
            tabs.push({ title, url, favicon, domain })
          }
          if (tabs.length > 0) {
            const defaultCatId = existingCats.get('默认') || 'uncategorized'
            groupsToCreate.push({ id: groupId, categoryId: defaultCatId, tabs })
          }
        }
      }

      if (groupsToCreate.length === 0) return false

      const totalTabs = groupsToCreate.reduce((sum, g) => sum + g.tabs.length, 0)
      const confirmed = window.confirm(
        `将导入 ${catsToCreate.length} 个类别、${groupsToCreate.length} 个标签组、共 ${totalTabs} 个标签，确认继续？`
      )
      if (!confirmed) return false

      await db.transaction('rw', [db.categories, db.tabGroups, db.tabs], async () => {
        for (const cat of catsToCreate) {
          await db.categories.add({
            id: cat.id,
            name: cat.name,
            icon: cat.icon,
            sortOrder: 999,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
          })
        }

        for (const g of groupsToCreate) {
          const tabOrder: string[] = []
          const tabRecords = g.tabs.map((t, idx) => {
            const tabId = crypto.randomUUID()
            tabOrder.push(tabId)
            return {
              id: tabId,
              groupId: g.id,
              categoryId: g.categoryId,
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
            id: g.id,
            categoryId: g.categoryId,
            isFavorite: false,
            sourceBrowser: detectBrowser(),
            tabOrder,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
          })
          await db.tabs.bulkAdd(tabRecords)
        }
      })

      return true
    } catch {
      return false
    }
  }

  return { exportAll, exportGroup, importBookmarks }
}
