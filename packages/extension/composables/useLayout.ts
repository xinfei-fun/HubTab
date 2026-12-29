import { useStorage } from '@vueuse/core'

const asideCollapsed = useStorage('hubtab-aside-collapsed', false)
const rightCollapsed = useStorage('hubtab-right-collapsed', false)

function toggleAside() {
  asideCollapsed.value = !asideCollapsed.value
}

function toggleRight() {
  rightCollapsed.value = !rightCollapsed.value
}

export function useLayout() {
  return { asideCollapsed, rightCollapsed, toggleAside, toggleRight }
}
