<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Copy, Star, X } from '@lucide/vue'
import { useTimeoutFn } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import ActionTooltip from '@/components/ActionTooltip.vue'
import { useFavoriteLinks } from '@/composables/useFavoriteLinks'
import SmartImage from '@/components/SmartImage.vue'
import type { SavedLink, Tab } from '@/types'

defineOptions({ name: 'SavedLinkRow' })
const props = defineProps<{ link: SavedLink; source?: Tab }>()
const emit = defineEmits<{ select: []; remove: [] }>()
const { t } = useI18n()
const { favoriteUrls, setFavorite } = useFavoriteLinks()
const saved = computed(() => favoriteUrls.value.has(props.link.url))
const starLabel = computed(() => t(saved.value ? 'favorites.unstar' : 'favorites.star'))
const hasGroup = computed(() => (props.source?.browserGroupId ?? -1) >= 0)
const confirmingRemove = ref(false)
const removeLabel = computed(() => t(confirmingRemove.value ? 'tabsCard.confirmDelete' : 'tabsCard.delete'))
function requestRemove() {
  if (confirmingRemove.value) emit('remove')
  confirmingRemove.value = !confirmingRemove.value
}

const feedback = ref('')
const { start } = useTimeoutFn(() => { feedback.value = '' }, 1800, { immediate: false })
async function copyLink() {
  try {
    await navigator.clipboard.writeText(props.link.url)
    feedback.value = 'favorites.copied'
  } catch {
    feedback.value = 'favorites.copyFailed'
  }
  start()
}
</script>

<template>
  <div class="tabItem" :class="{ hasGroup }" @click="$emit('select')">
    <div v-if="hasGroup" class="groupTab" :style="{ '--group-color': source?.browserGroupColor ?? 'grey' }">
      <span class="groupTabName">{{ source?.browserGroupTitle }}</span>
    </div>
    <SmartImage :src="link.favicon" :domain="link.domain" :width="18" :height="18" />
    <a class="tabTitle" :href="link.url" :title="link.url" target="_blank" rel="noopener noreferrer" @click.stop>{{ link.title || link.domain || link.url }}</a>
    <span class="tabUrl">{{ link.domain }}</span>
    <div class="actions" @click.stop>
      <ActionTooltip :label="starLabel">
        <button :class="{ saved }" :aria-pressed="saved" @click="setFavorite(link, !saved)">
          <Star :size="15" :fill="saved ? 'currentColor' : 'none'" />
        </button>
      </ActionTooltip>
      <ActionTooltip :hide-hint="Boolean(feedback)" :label="t('favorites.copy')">
        <button @click="copyLink">
          <Check v-if="feedback === 'favorites.copied'" :size="15" /><Copy v-else :size="15" />
        </button>
      </ActionTooltip>
      <ActionTooltip v-if="source" :label="removeLabel">
        <button class="remove" :class="{ confirming: confirmingRemove }"
          @click="requestRemove"
          @blur="confirmingRemove = false" @keydown.esc="confirmingRemove = false"><X :size="15" /></button>
      </ActionTooltip>
      <span role="status" :class="{ feedback }">{{ feedback ? t(feedback) : '' }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.tabItem {
    padding-left: 0;
    padding-right: 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    cursor: pointer;
    position: relative;
    transition: background-color 150ms;
    background-image: linear-gradient(#f6f7f9, #f6f7f9);
    background-size: calc(100% - 32px) 1px;
    background-position: 16px bottom;
    background-repeat: no-repeat;

    &.hasGroup {
        padding-left: 0;
    }

    &:not(.hasGroup) {
        padding-left: 16px;
    }

    &:hover {
        background-color: #F7FAFC;

    }

    &:last-child {
        background-image: none;
    }

    .groupTab {
        flex: none;
        max-width: 4px;
        height: 32px;
        background: var(--group-color);
        overflow: hidden;
        transition: max-width 280ms cubic-bezier(0.22, 1, 0.36, 1);
        align-self: center;

        .groupTabName {
            display: inline-block;
            padding: 0 12px;
            font-size: 11px;
            font-weight: 600;
            color: #fff;
            white-space: nowrap;
            line-height: 32px;
            opacity: 0;
            transition: opacity 120ms ease 120ms;
        }
    }

    &:hover .groupTab {
        max-width: min(20%, 160px);

        .groupTabName {
            opacity: 1;
        }
    }

    .tabTitle {
        font-size: 12px;
        font-weight: 500;
        color: #1372FD;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-decoration: none;

        &:hover {
            color: #0d5edb;
        }
    }

    .tabUrl {
        margin-left: auto;
        flex: none;
        font-size: 12px;
        color: #7b7f97;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: min(22%, 200px);
    }

}
.actions {
  display: flex;
  align-items: center;
  flex: none;
  border-left: 1px solid #edf0f3;
  padding-left: 8px;
  gap: 2px;

  button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: #667085;
    cursor: pointer;
    &:hover { background: #e8edf4; }
  }
  .saved { color: #b7791f; }
  .remove { margin-left: 0px; }
  .remove.confirming { color: #b42318; background: #fde8e8; }
  [role="status"] { position: absolute; }
  .feedback { right: 16px; bottom: 85%; z-index: 1; border-radius: 4px; background: #344054; color: white; padding: 3px 7px; font-size: 12px; }
}
</style>
