import { createI18n } from 'vue-i18n'
import zhCN from '@/locales/zh-CN.json'
import en from '@/locales/en.json'

export type Locale = 'zh-CN' | 'en'

const STORAGE_KEY = 'hubtab-locale'

function getBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en'
  return navigator.language.startsWith('zh') ? 'zh-CN' : 'en'
}

function getSavedLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return (saved === 'zh-CN' || saved === 'en') ? saved : getBrowserLocale()
  } catch {
    return getBrowserLocale()
  }
}

export const i18n = createI18n({
  legacy: false,
  locale: getSavedLocale(),
  fallbackLocale: 'en',
  messages: {
    'zh-CN': zhCN,
    en,
  },
})

export function setLocale(locale: Locale) {
  i18n.global.locale.value = locale
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch { /* noop */ }
}

export function getCurrentLocale(): Locale {
  return i18n.global.locale.value as Locale
}

import type { Category } from '@/types'

export function getCategoryDisplayName(cat: Category): string {
  const name = cat.name.trim()
  if (name) return name
  return i18n.global.t(cat.nameKey || 'category.unnamed')
}
