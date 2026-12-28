import Dexie, { type Table } from 'dexie'
import type { Category, FavoriteLink, PendingChange, Tab, TabGroup } from '@/types'
import { BUILTIN_COLORS, INBOX_CATEGORY_ID } from '../constants/categories'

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

    // V2 的内置名称是固定文案，清空后由 nameKey 提供翻译。update 不会创建缺失记录。
    this.version(3).upgrade(async (tx) => {
      const table = tx.table<Category, string>('categories')
      const now = Date.now()
      for (const [id, color] of Object.entries(BUILTIN_COLORS)) {
        await table.update(id, { name: '', color, updatedAt: now })
      }
    })

    // 新库只创建收纳箱，初始化与建库共用事务。
    this.on('populate', async (tx) => {
      const now = Date.now()
      await tx.table<Category, string>('categories').add({
        id: INBOX_CATEGORY_ID,
        name: '',
        nameKey: 'category.uncategorized',
        icon: 'default',
        color: BUILTIN_COLORS[INBOX_CATEGORY_ID],
        sortOrder: 0,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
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

export const DEFAULT_CATEGORY_KEY = 'defaultCategoryId'

// 前后台使用相同的回退顺序。旧库可能没有收纳箱，不能写入不存在的空间。
export async function getDefaultCategoryId(): Promise<string | undefined> {
  const saved = (await db.meta.get(DEFAULT_CATEGORY_KEY))?.value
  const preferred = typeof saved === 'string' ? saved : INBOX_CATEGORY_ID
  const category = await db.categories.get(preferred)
  if (category && !category.deletedAt) return category.id
  const active = await db.categories.filter(item => !item.deletedAt).sortBy('sortOrder')
  return active.find(item => item.id === INBOX_CATEGORY_ID)?.id ?? active[0]?.id
}

export function useDb() {
  return db
}
