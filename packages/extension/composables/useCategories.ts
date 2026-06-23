import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import type { Category } from '@/types'
import { Briefcase, FolderOpen, GraduationCap, Layers, User } from '@lucide/vue'

const DEFAULT_CATEGORIES: Omit<Category, 'deletedAt'>[] = [
  { id: 'uncategorized', name: '默认', nameKey: 'category.uncategorized', icon: 'default', sortOrder: 0, createdAt: 0, updatedAt: 0 },
  { id: 'work', name: '工作', nameKey: 'category.work', icon: 'work', sortOrder: 1, createdAt: 0, updatedAt: 0 },
  { id: 'personal', name: '个人', nameKey: 'category.personal', icon: 'personal', sortOrder: 2, createdAt: 0, updatedAt: 0 },
  { id: 'study', name: '学习', nameKey: 'category.study', icon: 'study', sortOrder: 3, createdAt: 0, updatedAt: 0 },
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
  const now = Date.now()
  await db.categories.bulkPut(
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

async function updateCategory(id: string, changes: Partial<Pick<Category, 'name' | 'icon' | 'sortOrder'>>) {
  await db.categories.update(id, { ...changes, updatedAt: Date.now() })
}

async function removeCategory(id: string) {
  await db.categories.update(id, { deletedAt: Date.now(), updatedAt: Date.now() })
}

export function useCategories() {
  return { list, seedDefaults, addCategory, updateCategory, removeCategory }
}
