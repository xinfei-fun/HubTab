import { useLiveQuery } from './useLiveQuery'
import { DEFAULT_CATEGORY_KEY, getDefaultCategoryId, useDb } from './useDb'
import { i18n } from './useI18n'
import { WORKSPACE_COLOR_ORDER, type WorkspaceColor } from '@/constants/categories'
import type { Category } from '@/types'

export { CATEGORY_ICONS } from '../constants/categories'

const db = useDb()

const list = useLiveQuery<Category[]>(() =>
    db.categories
      .filter(c => !c.deletedAt)
      .sortBy('sortOrder')
  )

const defaultCategoryId = useLiveQuery(getDefaultCategoryId, '')
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
export const SPACE_NAME_LIMIT = 16

export function spaceInitial(name: string) {
  return segmenter.segment(name.trim()).containing(0)?.segment ?? '·'
}

function nameKey(name: string) {
  return name.trim().normalize().toLowerCase()
}

export function spaceNameError(name: string, categories: Category[]) {
  const trimmed = name.trim()
  if (!trimmed) return 'category.nameRequired'
  // 粘贴长文本时只需读到第 17 个可见字符。
  let count = 0
  for (const _ of segmenter.segment(trimmed)) {
    if (++count > SPACE_NAME_LIMIT) return 'category.nameTooLong'
  }
  const key = nameKey(trimmed)
  const taken = categories.some(category => {
    if (category.name.trim()) return nameKey(category.name) === key
    // 内置名称随界面语言变化，所有可见译名都要参与判重。
    const translation = category.nameKey || 'category.unnamed'
    return i18n.global.availableLocales.some(locale =>
      nameKey(i18n.global.t(translation, {}, { locale })) === key)
  })
  if (taken) return 'category.nameTaken'
  return null
}

export function suggestSpaceColor(categories: Category[]): WorkspaceColor {
  const counts = new Map<string, number>()
  for (const { color } of categories) counts.set(color, (counts.get(color) ?? 0) + 1)
  return WORKSPACE_COLOR_ORDER.reduce((best, color) =>
    (counts.get(color) ?? 0) < (counts.get(best) ?? 0) ? color : best)
}

async function addCategory(item: { name: string; color: WorkspaceColor; makeDefault: boolean }) {
  return db.transaction('rw', db.categories, db.meta, async () => {
    // 在写事务中复查，避免两个工作台同时创建同名空间或分配相同顺序。
    const categories = await db.categories.filter(c => !c.deletedAt).toArray()
    const error = spaceNameError(item.name, categories)
    if (error) return { error } as const
    const now = Date.now()
    const id = crypto.randomUUID()
    await db.categories.add({
      id, name: item.name.trim(), color: item.color, icon: 'default',
      sortOrder: categories.reduce((max, c) => Math.max(max, c.sortOrder), -1) + 1,
      createdAt: now, updatedAt: now, deletedAt: null,
    })
    if (item.makeDefault) await db.meta.put({ key: DEFAULT_CATEGORY_KEY, value: id })
    return { id } as const
  })
}

async function updateCategory(id: string, changes: Partial<Pick<Category, 'name' | 'icon' | 'sortOrder' | 'color'>>) {
  await db.categories.update(id, { ...changes, updatedAt: Date.now() })
}

async function removeCategory(id: string) {
  await db.categories.update(id, { deletedAt: Date.now(), updatedAt: Date.now() })
}

export function useCategories() {
  return { list, defaultCategoryId, addCategory, updateCategory, removeCategory }
}
