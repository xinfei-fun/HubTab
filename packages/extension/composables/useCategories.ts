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
  return segmenter.segment(name.trim()).containing(0)?.segment ?? ''
}

function nameKey(name: string) {
  return name.trim().normalize().toLowerCase()
}

export function spaceNameError(name: string, categories: Category[], exceptId?: string) {
  const trimmed = name.trim()
  if (!trimmed) return 'category.nameRequired'
  // 粘贴长文本时只需读到第 17 个可见字符。
  let count = 0
  for (const _ of segmenter.segment(trimmed)) {
    if (++count > SPACE_NAME_LIMIT) return 'category.nameTooLong'
  }
  const key = nameKey(trimmed)
  const taken = categories.some(category => {
    if (category.id === exceptId) return false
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

interface SpaceDraft {
  name: string
  color: WorkspaceColor
  makeDefault: boolean
}

async function addCategory(item: SpaceDraft) {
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

async function updateCategory(original: Category, item: SpaceDraft, rename: boolean) {
  return db.transaction('rw', db.categories, db.meta, async () => {
    const { id } = original
    const current = await db.categories.get(id)
    if (!current || current.deletedAt || current.updatedAt !== original.updatedAt) {
      return { error: 'category.changed' } as const
    }
    if (rename) {
      const categories = await db.categories.filter(c => !c.deletedAt).toArray()
      const error = spaceNameError(item.name, categories, id)
      if (error) return { error } as const
    }
    // 仅改颜色或默认位置时，保留内置空间随语言切换的名称。
    await db.categories.update(id, {
      name: rename ? item.name.trim() : current.name,
      color: item.color,
      updatedAt: Date.now(),
    })
    if (item.makeDefault) await db.meta.put({ key: DEFAULT_CATEGORY_KEY, value: id })
    return { id } as const
  })
}

async function setDefaultCategory(id: string) {
  await db.transaction('rw', db.categories, db.meta, async () => {
    const space = await db.categories.get(id)
    if (!space || space.deletedAt) throw new Error('Workspace unavailable')
    await db.meta.put({ key: DEFAULT_CATEGORY_KEY, value: id })
  })
}

export type DeletePlan = {
  groups: number
  tabs: number
  destination: 'trash' | 'default'
  targetId: string
}

async function removeCategory(original: Category, plan: DeletePlan) {
  return db.transaction('rw', [db.categories, db.meta, db.tabGroups, db.tabs], async () => {
    const { id } = original
    const current = await db.categories.get(id)
    if (!current || current.deletedAt || current.updatedAt !== original.updatedAt) return 'category.changed'
    const target = await getDefaultCategoryId()
    if (!target || target === id) return 'category.deleteDefault'
    if (target !== plan.targetId) return 'category.changed'
    const groups = db.tabGroups.where('categoryId').equals(id).filter(g => !g.deletedAt)
    const tabs = db.tabs.where('categoryId').equals(id).filter(t => !t.deletedAt)
    if (await groups.count() !== plan.groups || await tabs.count() !== plan.tabs) return 'category.changed'
    const now = Date.now()
    const changes = plan.destination === 'default'
      ? { categoryId: target, updatedAt: now }
      : { deletedAt: now, updatedAt: now }
    await groups.modify(changes)
    await tabs.modify(changes)
    await db.categories.update(id, { deletedAt: now, updatedAt: now })
    return null
  })
}

export function useCategories() {
  return { list, defaultCategoryId, addCategory, updateCategory, setDefaultCategory, removeCategory }
}
