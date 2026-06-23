import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTabGroups } from './useTabGroups'
import { useTabs } from './useTabs'
import { useCategories } from './useCategories'

let t: ReturnType<typeof useI18n>['t'] | null = null

const API_BASE = 'https://hubtab.hubgpt.cc/api/share'

const STORAGE_PREFIX = 'hubtab_share_'

const isOpen = ref(false)
const shareGroupId = ref<string | null>(null)
const loading = ref(false)
const cachedUrl = ref('')
const passcode = ref('')
const usePasscode = ref(false)
const passcodeError = ref('')

const cacheKey = computed(() => shareGroupId.value ?? 'all')

function loadCache() {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + cacheKey.value)
    if (raw) {
      const data = JSON.parse(raw)
      cachedUrl.value = data.url || ''
      usePasscode.value = data.usePasscode || false
      passcode.value = data.passcode || ''
    } else {
      cachedUrl.value = ''
      usePasscode.value = false
      passcode.value = ''
    }
  } catch {
    cachedUrl.value = ''
    usePasscode.value = false
    passcode.value = ''
  }
}

function saveCache(url: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + cacheKey.value, JSON.stringify({
      url,
      usePasscode: usePasscode.value,
      passcode: passcode.value,
    }))
  } catch { /* ignore */ }
}

const CATEGORY_NAME_EN: Record<string, string> = {
  'category.uncategorized': 'Default',
  'category.work': 'Work',
  'category.personal': 'Personal',
  'category.study': 'Study',
}

function getCategoryNameEn(cat: { name: string; nameKey?: string }): string {
  if (cat.nameKey && CATEGORY_NAME_EN[cat.nameKey]) return CATEGORY_NAME_EN[cat.nameKey]
  return cat.name
}

function buildPayload() {
  const { allGroups } = useTabGroups()
  const { getTabsByGroup } = useTabs()
  const { list: categories } = useCategories()

  if (shareGroupId.value) {
    const group = allGroups.value.find(g => g.id === shareGroupId.value)
    if (!group) return null
    const cat = categories.value.find(c => c.id === group.categoryId)
    const catName = cat ? getCategoryNameEn(cat) : group.categoryId
    return {
      type: 'group',
      title: catName + ' · ' + new Date(group.createdAt).toISOString().slice(0, 10),
      categoryName: catName,
      passcode: usePasscode.value ? passcode.value : undefined,
      tabs: getTabsByGroup(group.id).map(t => ({
        title: t.title,
        url: t.url,
        domain: t.domain,
        favicon: t.favicon,
      })),
    }
  }

  const catMap = new Map(categories.value.map(c => [c.id, getCategoryNameEn(c)]))
  const catGroups = new Map<string, Array<{ title: string; tabs: Array<{ title: string; url: string; domain: string; favicon: string }> }>>()

  for (const g of allGroups.value) {
    const catName = catMap.get(g.categoryId) || g.categoryId
    if (!catGroups.has(catName)) catGroups.set(catName, [])
    catGroups.get(catName)!.push({
      title: new Date(g.createdAt).toISOString().slice(0, 10) + ' · ' + catName,
      tabs: getTabsByGroup(g.id).map(t => ({
        title: t.title,
        url: t.url,
        domain: t.domain,
        favicon: t.favicon,
      })),
    })
  }

  return {
    type: 'all',
    passcode: usePasscode.value ? passcode.value : undefined,
    categories: Array.from(catGroups.entries()).map(([name, groups]) => ({
      name,
      groups,
    })),
  }
}

async function createLink() {
  if (usePasscode.value) {
    if (!passcode.value) {
      passcodeError.value = t?.('passcode.empty') ?? 'Enter 4-digit passcode'
      return
    }
    if (!/^\d{4}$/.test(passcode.value)) {
      passcodeError.value = t?.('passcode.invalid') ?? 'Passcode must be 4 digits'
      return
    }
  }

  const payload = buildPayload()
  if (!payload) return

  loading.value = true
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('API error')
    const data = await res.json() as { url: string }
    cachedUrl.value = data.url
    saveCache(data.url)
  } catch {
    cachedUrl.value = ''
  } finally {
    loading.value = false
  }
}

async function copyLink() {
  if (!cachedUrl.value) return
  try {
    await navigator.clipboard.writeText(cachedUrl.value)
  } catch { /* ignore */ }
}

function open(groupId: string | null) {
  shareGroupId.value = groupId
  passcodeError.value = ''
  loadCache()
  isOpen.value = true
}

function close() {
  isOpen.value = false
}

watch(isOpen, (val) => {
  if (!val) {
    loading.value = false
  }
})

watch([passcode, usePasscode], () => {
  passcodeError.value = ''
})

export function useShare() {
  if (!t) {
    t = useI18n().t
  }
  return {
    isOpen,
    shareGroupId,
    loading,
    cachedUrl,
    passcode,
    usePasscode,
    passcodeError,
    open,
    close,
    createLink,
    copyLink,
  }
}
