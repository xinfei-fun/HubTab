import { useDb } from '@/composables/useDb'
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
  return !url.startsWith('chrome://') &&
    !url.startsWith('chrome-extension://') &&
    !url.startsWith('about:') &&
    url !== DASHBOARD_URL
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async ({ reason }) => {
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

    if (collectable.length > 0) {
      const now = Date.now()
      const groupId = crypto.randomUUID()
      const tabOrder: string[] = []

      const tabs = await Promise.all(collectable.map(async (tab, idx) => {
        const id = crypto.randomUUID()
        tabOrder.push(id)
        const tabData: any = {
          id, groupId, categoryId: 'uncategorized',
          title: tab.title || '', url: tab.url || '',
          domain: extractDomain(tab.url || ''),
          favicon: tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${extractDomain(tab.url || '')}&sz=32`, sortOrder: idx,
          createdAt: now, updatedAt: now, deletedAt: null,
        }
        if (tab.groupId > -1 && browser.tabGroups) {
          try {
            const g = await browser.tabGroups.get(tab.groupId)
            tabData.chromeGroupId = tab.groupId
            if (g.title) tabData.chromeGroupTitle = g.title
            if (g.color) tabData.chromeGroupColor = g.color
          } catch {
            // group may have been deleted between query and get
          }
        }
        return tabData
      }))

      await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
        await db.tabGroups.add({
          id: groupId, categoryId: 'uncategorized', isFavorite: false,
          sourceBrowser: detectBrowser(), tabOrder,
          createdAt: now, updatedAt: now, deletedAt: null,
        })
        await db.tabs.bulkAdd(tabs)
      })

      const tabIds = collectable.map(t => t.id!).filter((id): id is number => id !== undefined)
      await browser.tabs.remove(tabIds)
    }

    if (dashboardTab) {
      await browser.tabs.update(dashboardTab.id!, { active: true })
    } else {
      await browser.tabs.create({ url: DASHBOARD_URL, pinned: true })
    }
  })
})
