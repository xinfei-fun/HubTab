import { getDefaultCategoryId, useDb } from '@/composables/useDb'
import { detectBrowser } from '@/composables/useBrowser'

const DASHBOARD_URL = browser.runtime.getURL('/dashboard.html')
const db = useDb()

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

function isCollectable(url?: string): boolean {
  if (!url) return false
  const internal = ['chrome://', 'chrome-extension://', 'edge://', 'opera://', 'brave://', 'file://', 'about:']
  if (internal.some(p => url.startsWith(p))) return false
  return url !== DASHBOARD_URL
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason === 'install' || reason === 'update') {
      db.open()
    }

    if (reason === 'install') {
      const existing = await browser.tabs.query({ url: DASHBOARD_URL })
      if (existing.length === 0) {
        await browser.tabs.create({ url: DASHBOARD_URL, pinned: true })
      }
    }
  })

  browser.action.onClicked.addListener(async () => {
    const allTabs = await browser.tabs.query({ currentWindow: true })
    const dashboardTab = allTabs.find(t => t.url === DASHBOARD_URL)
    const collectable = allTabs.filter(t => t.id !== dashboardTab?.id && isCollectable(t.url))

    let groupMetaMap = new Map<number, { title?: string; color: string; collapsed: boolean }>()
    if (typeof browser.tabGroups !== 'undefined') {
      const windowId = allTabs[0]?.windowId
      if (windowId != null) {
        const nativeGroups = await browser.tabGroups.query({ windowId })
        for (const g of nativeGroups) {
          groupMetaMap.set(g.id, { title: g.title, color: g.color, collapsed: g.collapsed })
        }
      }
    }

    if (collectable.length > 0) {
      const now = Date.now()
      const groupId = crypto.randomUUID()
      const tabOrder: string[] = []

      const tabs = collectable.map((tab, idx) => {
        const id = crypto.randomUUID()
        tabOrder.push(id)
        const bgId = tab.groupId != null && tab.groupId > -1 ? tab.groupId : -1
        const bgMeta = bgId > -1 ? (groupMetaMap.get(bgId) ?? null) : null
        return {
          id, groupId,
          title: tab.title || '', url: tab.url || '',
          domain: extractDomain(tab.url || ''),
          favicon: tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${extractDomain(tab.url || '')}&sz=32`, sortOrder: idx,
          browserGroupId: bgId,
          browserGroupTitle: bgMeta?.title ?? null,
          browserGroupColor: bgMeta?.color ?? null,
          browserGroupCollapsed: bgMeta?.collapsed ?? null,
          createdAt: now, updatedAt: now, deletedAt: null,
        }
      })

      await db.transaction('rw', [db.meta, db.categories, db.tabGroups, db.tabs], async () => {
        const categoryId = await getDefaultCategoryId()
        if (!categoryId) throw new Error('No active workspace available')
        await db.tabGroups.add({
          id: groupId, categoryId, isFavorite: false,
          sourceBrowser: detectBrowser(), tabOrder,
          createdAt: now, updatedAt: now, deletedAt: null,
        })
        await db.tabs.bulkAdd(tabs.map(tab => ({ ...tab, categoryId })))
      })

      const tabIds = collectable.map(t => t.id!).filter((id): id is number => id !== undefined)
      try {
        await browser.tabs.remove(tabIds)
      } catch (err) {
        console.warn('[HubTab] Failed to close some tabs:', err)
      }
    }

    if (dashboardTab) {
      await browser.tabs.update(dashboardTab.id!, { active: true })
    } else {
      await browser.tabs.create({ url: DASHBOARD_URL, pinned: true })
    }
  })
})
