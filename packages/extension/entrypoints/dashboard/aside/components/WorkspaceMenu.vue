<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Pencil, Star, Trash2 } from '@lucide/vue'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuPortal, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from 'reka-ui'
import { useCategories } from '@/composables/useCategories'
import type { Category } from '@/types'

defineOptions({ name: 'WorkspaceMenu' })
const props = defineProps<{ space: Category }>()
const emit = defineEmits<{ edit: [button: HTMLElement]; remove: [button: HTMLElement] }>()
const { t } = useI18n()
const { defaultCategoryId, setDefaultCategory } = useCategories()
const isDefault = computed(() => props.space.id === defaultCategoryId.value)
const menuOpen = ref(false)
const failed = ref(false)
let button: HTMLElement | null = null
let action: 'edit' | 'remove' | undefined

function remember(event: MouseEvent) {
  button = (event.currentTarget as HTMLElement).querySelector('.ws-nav')
  failed.value = false
}

function keyboard(event: KeyboardEvent) {
  if (!(event.shiftKey && event.key === 'F10') && event.key !== 'ContextMenu') return
  event.preventDefault()
  const row = event.currentTarget as HTMLElement
  const rect = row.getBoundingClientRect()
  row.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true, cancelable: true, clientX: rect.left + 16, clientY: rect.bottom,
  }))
}

// 等菜单释放焦点后再打开弹窗。
function close(event: Event) {
  if (!button || !action) return
  event.preventDefault()
  if (action === 'edit') emit('edit', button)
  else emit('remove', button)
  action = undefined
}

async function setDefault() {
  try {
    await setDefaultCategory(props.space.id)
  } catch {
    failed.value = true
  }
}
</script>

<template>
  <ContextMenuRoot @update:open="menuOpen = $event">
    <ContextMenuTrigger as-child @pointerdown="remember" @contextmenu="remember" @keydown="keyboard">
      <slot :open="menuOpen" />
    </ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent class="workspace-menu" :collision-padding="8" @close-auto-focus="close">
        <ContextMenuItem @select="action = 'edit'"><Pencil />{{ t('category.editSpace') }}</ContextMenuItem>
        <ContextMenuItem :disabled="isDefault" @select="setDefault">
          <Star />{{ t(isDefault ? 'category.default' : 'category.makeDefault') }}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem class="danger" :disabled="isDefault" @select="action = 'remove'">
          <Trash2 />{{ t('category.deleteSpace') }}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
  <small v-if="failed" role="alert">{{ t('category.saveFailed') }}</small>
</template>

<style lang="scss">
.workspace-menu {
  z-index: 8000;
  min-width: 176px;
  padding: var(--hub-spacing-1);
  border-radius: var(--hub-corner-medium);
  background: var(--hub-color-surface-container-high);
  box-shadow: var(--hub-elevation-level-3);
  color: var(--hub-color-content-on-surface);
  font-size: var(--hub-type-body-medium-size);
  [role="menuitem"] {
    display: flex;
    align-items: center;
    gap: var(--hub-spacing-2);
    height: var(--hub-control-height-md);
    padding-inline: var(--hub-spacing-3);
    border-radius: var(--hub-corner-small);
    cursor: pointer;
    svg { width: var(--hub-icon-size-md); height: var(--hub-icon-size-md); }
    &.danger { color: var(--hub-color-role-error); }
    &[data-highlighted] { outline: none; background: color-mix(in srgb, currentColor var(--hub-state-focus-opacity), transparent); }
    &[data-disabled] { opacity: .38; cursor: not-allowed; }
  }
  [role="separator"] { height: 1px; margin: var(--hub-spacing-1); background: var(--hub-color-outline-variant); }
}
</style>
