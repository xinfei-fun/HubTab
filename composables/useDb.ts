import Dexie, { type Table } from 'dexie'
import type { Category, PendingChange, Tab, TabGroup } from '@/types'

class HubTabDb extends Dexie {
  tabGroups!: Table<TabGroup, string>
  tabs!: Table<Tab, string>
  categories!: Table<Category, string>
  pendingChanges!: Table<PendingChange, string>
  meta!: Table<{ key: string; value: unknown }, string>

  constructor() {
    super('hubtab')

    this.version(1).stores({
      tabGroups: 'id, categoryId, isFavorite, createdAt, deletedAt',
      tabs: 'id, groupId, categoryId, title, domain, createdAt, deletedAt',
      categories: 'id, sortOrder, deletedAt',
      pendingChanges: 'id, entityType, createdAt',
      meta: 'key',
    })

    this.version(2).stores({
      tabGroups: 'id, categoryId, isFavorite, createdAt, deletedAt',
      tabs: 'id, groupId, categoryId, title, domain, chromeGroupId, createdAt, deletedAt',
      categories: 'id, sortOrder, deletedAt',
      pendingChanges: 'id, entityType, createdAt',
      meta: 'key',
    })

    this.tabGroups = this.table('tabGroups')
    this.tabs = this.table('tabs')
    this.categories = this.table('categories')
    this.pendingChanges = this.table('pendingChanges')
    this.meta = this.table('meta')
  }
}

const db = new HubTabDb()

export function useDb() {
  return db
}
