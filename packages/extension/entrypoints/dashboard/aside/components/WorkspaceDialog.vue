<script setup lang="ts">
import { computed, ref, shallowRef, useId, watch } from 'vue'
import type { Category } from '@/types'
import { getCategoryDisplayName } from '@/composables/useI18n'
import { useI18n } from 'vue-i18n'
import { Check, Plus } from '@lucide/vue'
import { HubButton, HubCheckbox, HubDialog, HubIconButton, HubTextField } from '@hubtab/ui'
import { WORKSPACE_COLORS, WORKSPACE_COLOR_ORDER, type WorkspaceColor } from '@/constants/categories'
import { SPACE_NAME_LIMIT, spaceInitial, spaceNameError, suggestSpaceColor, useCategories } from '@/composables/useCategories'

defineOptions({ name: 'WorkspaceDialog' })
const emit = defineEmits<{ created: [id: string] }>()
const { t } = useI18n()
const { list, defaultCategoryId, addCategory, updateCategory } = useCategories()
const original = shallowRef<Category>()
const originalName = ref('')
const isDefault = computed(() => !!original.value && original.value.id === defaultCategoryId.value)
let trigger: HTMLElement | null = null
const formId = useId()
const nameField = ref<InstanceType<typeof HubTextField>>()
const open = ref(false)
const saving = ref(false)
const name = ref('')
const color = ref<WorkspaceColor>(WORKSPACE_COLOR_ORDER[0])
const makeDefault = ref(false)
const submitError = ref('')
const composing = ref(false)
const renamed = computed(() => name.value.trim() !== originalName.value)
const unchanged = computed(() => original.value && !renamed.value &&
  color.value === original.value.color && (!makeDefault.value || isDefault.value))
const validation = computed(() => original.value && !renamed.value ? null :
  spaceNameError(name.value, list.value, original.value?.id))
const nameError = computed(() => {
  const key = validation.value
  return key && name.value ? t(key, { limit: SPACE_NAME_LIMIT }) : ''
})

function edit(space: Category, button: HTMLElement) {
  trigger = button
  original.value = space
  open.value = true
}
defineExpose({ edit })

watch(open, visible => {
  if (!visible) return
  originalName.value = original.value ? getCategoryDisplayName(original.value) : ''
  name.value = originalName.value
  color.value = original.value
    ? WORKSPACE_COLOR_ORDER.find(id => id === original.value?.color) ?? 'color7'
    : suggestSpaceColor(list.value)
  makeDefault.value = false
  composing.value = false
  submitError.value = ''
})
watch([name, color, makeDefault], () => { submitError.value = '' })

function focusName(event: Event) {
  event.preventDefault()
  nameField.value?.focus()
}

function restoreFocus(event: Event) {
  if (trigger?.isConnected) {
    event.preventDefault()
    trigger.focus({ preventScroll: true })
  }
  trigger = null
  original.value = undefined
}

async function submit() {
  if (saving.value || composing.value || validation.value || unchanged.value) return
  saving.value = true
  submitError.value = ''
  try {
    const draft = { name: name.value, color: color.value, makeDefault: makeDefault.value }
    const result = original.value
      ? await updateCategory(original.value, draft, renamed.value)
      : await addCategory(draft)
    if (result.error) {
      submitError.value = result.error
      return
    }
    open.value = false
    if (!original.value) emit('created', result.id)
  } catch (error) {
    console.error('[HubTab] Failed to save workspace', error)
    submitError.value = original.value ? 'category.saveFailed' : 'category.createFailed'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <HubDialog
    v-model:open="open"
    :title="t(original ? 'category.editSpace' : 'category.addSpace')"
    :close-label="t('common.close')"
    :width="440"
    :show-close="!saving"
    :close-on-escape="!saving"
    :close-on-overlay-click="!saving"
    @open-auto-focus="focusName"
    @close-auto-focus="restoreFocus"
  >
    <template #trigger>
      <HubIconButton :icon="Plus" :label="t('category.addSpace')" size="xs" />
    </template>
    <form :id="formId" class="space-form" :aria-busy="saving" @submit.prevent="submit">
      <div>
        <label class="space-label" :for="formId + '-name'">{{ t('category.spaceName') }}</label>
        <div class="space-name">
          <span class="space-preview" aria-hidden="true" :style="{ backgroundColor: WORKSPACE_COLORS[color] }">
            <span>{{ spaceInitial(name) }}</span>
          </span>
          <HubTextField
            :id="formId + '-name'"
            ref="nameField"
            v-model="name"
            size="lg"
            required
            autocomplete="off"
            :disabled="saving"
            :placeholder="t('category.namePlaceholder')"
            :error="nameError"
            @compositionstart="composing = true"
            @compositionend="composing = false"
          />
        </div>
      </div>
      <fieldset :disabled="saving">
        <legend class="space-label">{{ t('category.spaceColor') }}</legend>
        <div class="space-palette">
          <label v-for="id in WORKSPACE_COLOR_ORDER" :key="id" :style="{ backgroundColor: WORKSPACE_COLORS[id] }">
            <input v-model="color" type="radio" name="space-color" :value="id" :aria-label="t('category.' + id)" />
            <Check v-if="color === id" :size="16" :stroke-width="2.5" aria-hidden="true" />
          </label>
        </div>
      </fieldset>
      <HubCheckbox :model-value="isDefault || makeDefault" :label="t('category.makeDefault')"
        :disabled="saving || isDefault" @update:model-value="makeDefault = $event === true" />
      <span v-if="submitError && !nameError" role="alert">{{ t(submitError, { limit: SPACE_NAME_LIMIT }) }}</span>
    </form>
    <template #footer>
      <HubButton variant="text" class="space-cancel" :disabled="saving" @click="open = false">
        {{ t('category.cancel') }}
      </HubButton>
      <HubButton type="submit" :form="formId" class="space-create" :disabled="saving || !!validation || unchanged">
        {{ original ? t(saving ? 'category.saving' : 'category.save') : t(saving ? 'category.creating' : 'category.create') }}
      </HubButton>
    </template>
  </HubDialog>
</template>

<style lang="scss">
.space-form {
  display: grid;
  gap: var(--hub-spacing-4);
  grid-template-columns: minmax(0, 1fr);

  .space-label {
    display: block;
    padding: 0;
    margin-bottom: var(--hub-spacing-2);
    font-size: var(--hub-type-label-large-size);
    line-height: var(--hub-type-label-large-line-height);
    font-weight: var(--hub-type-label-large-weight);
  }

  .space-name {
    display: flex;
    gap: var(--hub-spacing-2);
    align-items: flex-start;
  }

  .space-preview {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--hub-control-height-lg);
    height: var(--hub-control-height-lg);
    border-radius: var(--hub-corner-medium);
    color: #242937;
    font-size: var(--hub-type-title-medium-size);
    font-weight: 600;
    line-height: 1;
    text-align: center;
    overflow: hidden;
    span { text-box: trim-both cap alphabetic; }
  }

  fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  .space-palette {
    display: grid;
    grid-template-columns: repeat(auto-fit, var(--hub-control-height-sm));
    gap: var(--hub-spacing-3);
    justify-content: space-between;

    label {
      position: relative;
      display: grid;
      place-items: center;
      height: var(--hub-control-height-sm);
      border-radius: var(--hub-corner-small);
      color: #242937;
      cursor: pointer;
      &:hover { box-shadow: inset 0 0 0 var(--hub-control-height-sm) color-mix(in srgb, currentColor var(--hub-state-hover-opacity), transparent); }
      &:has(:focus-visible) { outline: 2px solid var(--hub-color-role-primary); outline-offset: -2px; }
    }

    input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: inherit; }
  }
  [role="alert"] { color: var(--hub-color-role-error); font-size: var(--hub-type-body-small-size); }
}
.space-cancel { min-width: 64px; }
.space-create { min-width: 80px; }
</style>
