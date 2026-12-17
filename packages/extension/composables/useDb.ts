import Dexie, { type Table } from 'dexie'
import type { Category, FavoriteLink, PendingChange, Tab, TabGroup } from '@/types'

class HubTabDb extends Dexie {
  tabGroups!: Table<TabGroup, string>
  favoriteLinks!: Table<FavoriteLink, string>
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

    this.version(2).stores({ favoriteLinks: 'url, savedAt' })

    // v3：给分类补一个颜色 token（color1..color7）。老用户只会有这几个内置空间，
    // 升级时按内置映射写死即可；仅新增非索引字段，schema 不变。
    this.version(3).upgrade(async (tx) => {
      const table = tx.table('categories')
      const all = (await table.toArray()) as Category[]
      if (all.length === 0) return
      const BUILTIN_COLORS: Record<string, string> = {
        uncategorized: 'color7',
        work: 'color1',
        personal: 'color2',
        study: 'color3',
      }
      const now = Date.now()
      const next = all.map((c) => {
        const rec: Category = { ...c }
        if (!rec.color) rec.color = BUILTIN_COLORS[rec.id] ?? 'color7'
        rec.updatedAt = now
        return rec
      })
      await table.bulkPut(next)
    })

    this.favoriteLinks = this.table('favoriteLinks')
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
