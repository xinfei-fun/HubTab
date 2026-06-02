import { computed, ref, watch } from 'vue'
import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import { useTabs } from './useTabs'
import type { TabGroup, Tab } from '@/types'

const db = useDb()
const { allTabs } = useTabs()

const activeNav = ref('overview')

const selectedGroupId = ref<string | null>(null)

const selectedTabId = ref<string | null>(null)

const selectedGroup = computed(() => {
  if (!selectedGroupId.value) return null
  return allGroups.value.find(g => g.id === selectedGroupId.value) ?? null
})

const allGroups = useLiveQuery<TabGroup[]>(() =>
    db.tabGroups
      .filter(g => !g.deletedAt)
      .toArray()
  )

const displayedGroups = computed(() => {
  let list = allGroups.value
  const nav = activeNav.value

  if (nav === 'overview') return []

  if (nav === 'recent') {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
    list = list.filter(g => g.createdAt > oneDayAgo)
  }

  if (nav === 'favorites') {
    list = list.filter(g => g.isFavorite)
  }

  if (!['overview', 'recent', 'favorites', 'all'].includes(nav)) {
    list = list.filter(g => g.categoryId === nav)
  }

  return list.sort((a, b) => b.createdAt - a.createdAt)
})

const counts = computed(() => {
  const tabsList = allTabs.value
  const favoriteGroupIds = new Set(allGroups.value.filter(g => g.isFavorite).map(g => g.id))
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
  return {
    total: tabsList.length,
    recent: tabsList.filter(t => t.createdAt > oneDayAgo).length,
    favorites: tabsList.filter(t => favoriteGroupIds.has(t.groupId)).length,
  }
})

watch(displayedGroups, (groups) => {
  if (selectedGroupId.value && !groups.find(g => g.id === selectedGroupId.value)) {
    clearSelection()
  }
})

function setNav(nav: string) {
  activeNav.value = nav
}

function selectGroup(id: string, tabId?: string) {
  selectedGroupId.value = id
  selectedTabId.value = tabId ?? null
}

function clearSelection() {
  selectedGroupId.value = null
  selectedTabId.value = null
}

async function addGroup(
  groupData: { categoryId: string; sourceBrowser?: string | null },
  tabs: Omit<Tab, 'id' | 'groupId' | 'deletedAt'>[]
) {
  const now = Date.now()
  const groupId = crypto.randomUUID()

  const group: TabGroup = {
    id: groupId,
    categoryId: groupData.categoryId,
    isFavorite: false,
    sourceBrowser: groupData.sourceBrowser ?? null,
    tabOrder: [],
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }

  const tabRecords: Tab[] = tabs.map((tab, idx) => {
    const tabId = crypto.randomUUID()
    group.tabOrder.push(tabId)
    return {
      id: tabId,
      groupId,
      categoryId: groupData.categoryId,
      title: tab.title,
      url: tab.url,
      domain: tab.domain,
      favicon: tab.favicon,
      sortOrder: idx,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }
  })

  await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
    await db.tabGroups.add(group)
    await db.tabs.bulkAdd(tabRecords)
  })
}

async function updateGroupCategory(groupId: string, categoryId: string) {
  const group = await db.tabGroups.get(groupId)
  if (!group || group.deletedAt) return
  const now = Date.now()
  await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
    await db.tabGroups.update(groupId, { categoryId, updatedAt: now })
    for (const tabId of group.tabOrder) {
      await db.tabs.update(tabId, { categoryId, updatedAt: now })
    }
  })
}

async function toggleFavorite(groupId: string) {
  const group = await db.tabGroups.get(groupId)
  if (!group || group.deletedAt) return
  await db.tabGroups.update(groupId, {
    isFavorite: !group.isFavorite,
    updatedAt: Date.now(),
  })
}

async function removeGroup(groupId: string) {
  const now = Date.now()
  const group = await db.tabGroups.get(groupId)
  if (!group || group.deletedAt) return

  await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
    await db.tabGroups.update(groupId, { deletedAt: now, updatedAt: now })
    for (const tabId of group.tabOrder) {
      await db.tabs.update(tabId, { deletedAt: now, updatedAt: now })
    }
  })
}

async function removeTabFromGroup(tabId: string, groupId: string) {
  const now = Date.now()
  const group = await db.tabGroups.get(groupId)
  if (!group || group.deletedAt) return

  const newOrder = group.tabOrder.filter(id => id !== tabId)
  await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
    await db.tabs.update(tabId, { deletedAt: now, updatedAt: now })
    await db.tabGroups.update(groupId, { tabOrder: newOrder, updatedAt: now })
  })
}

export function useTabGroups() {
  return {
    activeNav,
    allGroups,
    displayedGroups,
    counts,
    selectedGroupId,
    selectedGroup,
    selectedTabId,
    setNav,
    selectGroup,
    clearSelection,
    addGroup,
    updateGroupCategory,
    toggleFavorite,
    removeGroup,
    removeTabFromGroup,
  }
}
