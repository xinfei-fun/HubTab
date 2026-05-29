import { createI18n } from 'vue-i18n'
import zhCN from '@/locales/zh-CN.json'
import en from '@/locales/en.json'

export type Locale = 'zh-CN' | 'en'

const STORAGE_KEY = 'hubtab-locale'

function getBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'zh-CN'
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

const CATEGORY_NAME_KEYS: Record<string, string> = {
  uncategorized: 'category.default',
  work: 'category.work',
  personal: 'category.personal',
  study: 'category.study',
}

export function getCategoryDisplayName(id: string, fallback: string): string {
  const key = CATEGORY_NAME_KEYS[id]
  return key ? i18n.global.t(key) : fallback
}
