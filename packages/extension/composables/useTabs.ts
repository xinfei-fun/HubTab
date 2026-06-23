import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import type { Tab } from '@/types'

const db = useDb()

const allTabs = useLiveQuery<Tab[]>(() =>
    db.tabs
      .filter(t => !t.deletedAt)
      .toArray()
  )

function getTabsByGroup(groupId: string): Tab[] {
  return allTabs.value
    .filter(t => t.groupId === groupId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

function searchTabs(query: string, categoryId: string): Tab[] {
  let list = allTabs.value

  if (categoryId !== 'all') {
    list = list.filter(t => t.categoryId === categoryId)
  }

  if (query) {
    const q = query.toLowerCase()
    list = list.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        t.url.toLowerCase().includes(q)
    )
  }

  return list
}

export function useTabs() {
  return { allTabs, getTabsByGroup, searchTabs }
}
