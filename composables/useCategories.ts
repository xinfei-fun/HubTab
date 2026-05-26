import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import type { Category } from '@/types'

const DEFAULT_CATEGORIES: Omit<Category, 'deletedAt'>[] = [
  { id: 'work', name: '工作', icon: 'work', sortOrder: 1, createdAt: 0, updatedAt: 0 },
  { id: 'personal', name: '个人', icon: 'personal', sortOrder: 2, createdAt: 0, updatedAt: 0 },
  { id: 'study', name: '学习', icon: 'study', sortOrder: 3, createdAt: 0, updatedAt: 0 },
]

const db = useDb()

const list = useLiveQuery<Category[]>(() =>
    db.categories
      .filter(c => !c.deletedAt)
      .sortBy('sortOrder')
  )

async function seedDefaults() {
  const count = await db.categories.count()
  if (count > 0) return

  const now = Date.now()
  const categories = DEFAULT_CATEGORIES.map(c => ({
    ...c,
    createdAt: now,
    updatedAt: now,
    deletedAt: null as number | null,
  }))
  await db.categories.bulkAdd(categories)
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
