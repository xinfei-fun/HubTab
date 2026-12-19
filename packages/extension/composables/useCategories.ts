import { useLiveQuery } from './useLiveQuery'
import { useDb } from './useDb'
import type { Category } from '@/types'

export { CATEGORY_ICONS } from '../constants/categories'

const db = useDb()

const list = useLiveQuery<Category[]>(() =>
    db.categories
      .filter(c => !c.deletedAt)
      .sortBy('sortOrder')
  )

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
  return { list, addCategory, updateCategory, removeCategory }
}
