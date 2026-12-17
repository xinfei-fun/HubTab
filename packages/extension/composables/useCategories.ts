import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import type { Category } from '@/types'
import { Briefcase, FolderOpen, GraduationCap, Layers, User } from '@lucide/vue'

const DEFAULT_CATEGORIES: Omit<Category, 'createdAt' | 'updatedAt' | 'deletedAt'>[] = [
  { id: 'uncategorized', name: '收纳箱', nameKey: 'category.uncategorized', icon: 'default', color: 'color7', sortOrder: 0 },
]

export const CATEGORY_ICONS: Record<string, typeof Layers> = {
  all: Layers,
  default: FolderOpen,
  work: Briefcase,
  personal: User,
  study: GraduationCap,
}

const db = useDb()

const list = useLiveQuery<Category[]>(() =>
    db.categories
      .filter(c => !c.deletedAt)
      .sortBy('sortOrder')
  )

async function seedDefaults() {
  // 只在完全没有分类时初始化（新用户）：只建一个「收纳箱」。
  const count = await db.categories.count()
  if (count > 0) return
  const now = Date.now()
  await db.categories.bulkAdd(
    DEFAULT_CATEGORIES.map(c => ({
      ...c,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }))
  )
}

async function addCategory(item: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) {
  const now = Date.now()
  await db.categories.add({
    id: crypto.randomUUID(),
    ...item,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  })
}

async function updateCategory(id: string, changes: Partial<Pick<Category, 'name' | 'icon' | 'sortOrder' | 'color'>>) {
  await db.categories.update(id, { ...changes, updatedAt: Date.now() })
}

async function removeCategory(id: string) {
  await db.categories.update(id, { deletedAt: Date.now(), updatedAt: Date.now() })
}

export function useCategories() {
  return { list, seedDefaults, addCategory, updateCategory, removeCategory }
}
