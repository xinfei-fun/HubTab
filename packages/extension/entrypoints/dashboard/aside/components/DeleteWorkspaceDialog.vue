<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { HubButton, HubDialog } from '@hubtab/ui'
import { useCategories, type DeletePlan } from '@/composables/useCategories'
import { getCategoryDisplayName } from '@/composables/useI18n'
import { useTabGroups } from '@/composables/useTabGroups'
import { useTabs } from '@/composables/useTabs'
import type { Category } from '@/types'

defineOptions({ name: 'DeleteWorkspaceDialog' })
const emit = defineEmits<{ deleted: [id: string] }>()
const { t } = useI18n()
const { list, defaultCategoryId, removeCategory } = useCategories()
const { allGroups } = useTabGroups()
const { allTabs } = useTabs()
const space = shallowRef<Category>()
const target = shallowRef<Category>()
const plan = ref<DeletePlan>()
const open = ref(false)
const saving = ref(false)
const error = ref('')
const cancel = ref<InstanceType<typeof HubButton>>()
let trigger: HTMLElement
let fallback: HTMLElement | null

function show(item: Category, button: HTMLElement) {
  const destination = list.value.find(c => c.id === defaultCategoryId.value)
  if (!destination || destination.id === item.id) return
  trigger = button
  fallback = button.closest('.workspace')?.querySelector('.section-title button') ?? null
  space.value = item
  target.value = destination
  plan.value = {
    groups: allGroups.value.filter(g => g.categoryId === item.id).length,
    tabs: allTabs.value.filter(tab => tab.categoryId === item.id).length,
    destination: 'trash',
    targetId: destination.id,
  }
  error.value = ''
  open.value = true
}
defineExpose({ show })

function restore(event: Event) {
  event.preventDefault()
  const element = trigger.isConnected && space.value ? trigger : fallback
  element?.focus({ preventScroll: true })
}

async function confirm() {
  if (saving.value || !space.value || !plan.value) return
  saving.value = true
  try {
    const failure = await removeCategory(space.value, { ...plan.value })
    if (failure) {
      error.value = failure
      return
    }
    emit('deleted', space.value.id)
    space.value = undefined
    open.value = false
  } catch {
    error.value = 'category.deleteFailed'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <HubDialog
    v-model:open="open" :width="440" :title="t('category.deleteSpace')" :close-label="t('common.close')"
    :show-close="!saving" :close-on-escape="!saving" :close-on-overlay-click="!saving"
    @open-auto-focus.prevent="cancel?.$el.focus()" @close-auto-focus="restore"
  >
    <div v-if="space && target && plan" class="delete-space">
      <div>{{ t('category.deleteConfirm', { name: getCategoryDisplayName(space) }) }}</div>
      <fieldset v-if="plan.groups || plan.tabs" :disabled="saving">
        <legend>{{ t('category.deleteContents', { groups: plan.groups, tabs: plan.tabs }) }}</legend>
        <label>
          <input v-model="plan.destination" type="radio" name="destination" value="trash" />
          {{ t('category.toTrash') }}
        </label>
        <label>
          <input v-model="plan.destination" type="radio" name="destination" value="default" />
          {{ t('category.toDefault', { name: getCategoryDisplayName(target) }) }}
        </label>
      </fieldset>
      <span v-if="error" role="alert">{{ t(error) }}</span>
    </div>
    <template #footer>
      <HubButton ref="cancel" variant="text" :disabled="saving" @click="open = false">{{ t('category.cancel') }}</HubButton>
      <HubButton tone="danger" :disabled="saving" @click="confirm">{{ t('category.deleteSpace') }}</HubButton>
    </template>
  </HubDialog>
</template>

<style lang="scss">
.delete-space {
  font-size: var(--hub-type-body-medium-size);
  line-height: var(--hub-type-body-medium-line-height);
  fieldset { border: 0; margin: var(--hub-spacing-4) 0 0; padding: 0; min-width: 0; }
  legend { padding: 0; margin-bottom: var(--hub-spacing-2); color: var(--hub-color-content-on-surface-variant); }
  label { display: flex; align-items: center; min-height: var(--hub-control-height-md); gap: var(--hub-spacing-2); cursor: pointer; }
  input { flex: none; margin: 0; width: var(--hub-icon-size-md); height: var(--hub-icon-size-md); accent-color: var(--hub-color-role-primary); }
  [role="alert"] { display: block; margin-top: var(--hub-spacing-2); color: var(--hub-color-role-error); }
}
</style>
