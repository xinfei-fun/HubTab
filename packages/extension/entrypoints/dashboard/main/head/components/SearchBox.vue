<template>
  <div class="searchBox" :class="{ expanded }" @keydown.esc.capture.stop.prevent="closeSearch">
    <ComboboxRoot v-model="selectedTab" v-model:open="open" class="combobox">

      <ComboboxAnchor class="inputWrap" @click="focusSearch">
        <Search :size="18" class="searchIcon" />
        <ComboboxInput
          ref="inputRef" v-model="searchQuery" class="input"
          :aria-keyshortcuts="isMac ? 'Meta+K' : 'Control+K'"
          :aria-label="t('search.placeholder')"
          :placeholder="t(expanded ? 'search.placeholder' : 'search.compact')"
          @focus="focused = true" @blur="focused = false"
        />
        <kbd v-if="!expanded" class="kbd">{{ shortcut }}</kbd>
        <button v-else type="button" class="kbd" :aria-label="t('common.close')"
          tabindex="-1" @mousedown.prevent @click.stop="closeSearch">Esc</button>
      </ComboboxAnchor>

      <ComboboxPortal>
        <ComboboxContent class="comboboxContent" side="bottom" :side-offset="2" position="popper" align="end"
          position-strategy="fixed">
          <ComboboxEmpty class="empty">{{ t('search.noResults') }}</ComboboxEmpty>
          <ComboboxGroup>
            <ComboboxLabel class="comboboxLabel">{{ t('search.tabs') }}</ComboboxLabel>
            <ComboboxItem v-for="tab in filteredTabs" :key="tab.id" :value="tab" class="comboboxItem">
              <SmartImage :src="tab.favicon" :domain="tab.domain" :width="16" :height="16" />
              <span class="tabTitle">{{ tab.title }}</span>
              <span class="tabUrl">{{ tab.url }}</span>
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import { Search } from '@lucide/vue';
import SmartImage from '@/components/SmartImage.vue';
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui';
import { useTabs } from '@/composables/useTabs';

defineOptions({ name: 'SearchBox' });

const { t } = useI18n()

const inputRef = ref<{ $el: HTMLInputElement } | null>(null);

const selectedTab = ref<{ url: string } | null>(null);
const searchQuery = ref('');

const { searchTabs } = useTabs()

const filteredTabs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return searchTabs(q, 'all').map(tab => ({
    id: tab.id,
    title: tab.title,
    url: tab.url,
    favicon: tab.favicon,
    domain: tab.domain,
  }));
});

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone/i.test(navigator.platform);
const shortcut = isMac ? '⌘ K' : 'Ctrl K'
const focused = ref(false)
const open = ref(false)
const expanded = computed(() => focused.value || open.value)

function focusSearch() {
  inputRef.value?.$el.focus()
}

function closeSearch() {
  open.value = false
  searchQuery.value = ''
  inputRef.value?.$el.blur()
}

onKeyStroke('k', (event) => {
  if (event.isComposing || event.altKey || event.shiftKey || event.defaultPrevented) return
  if (!(isMac ? event.metaKey : event.ctrlKey)) return
  if (document.querySelector('[role="dialog"][data-state="open"]')) return
  event.preventDefault()
  focusSearch()
  inputRef.value?.$el.select()
})

watch(selectedTab, (tab) => {
  if (!tab) return
  window.open(tab.url, '_blank')
  selectedTab.value = null
  nextTick(closeSearch)
})
</script>

<style lang="scss" scoped>
  .searchBox {
    display: flex;
    align-items: center;
    width: 200px;
    min-width: 0;
    container-type: inline-size;
    height: var(--hub-control-height-md);
    background: var(--hub-color-surface-container-low);
    border: 1px solid transparent;
    border-radius: var(--hub-corner-medium);
    overflow: hidden;
    @media (prefers-reduced-motion: no-preference) {
      transition: width 200ms cubic-bezier(.2, 0, 0, 1), background-color 150ms;
    }

    &:hover { background: var(--hub-color-surface-container); }

    &.expanded {
      width: 440px;
      background: var(--hub-color-surface-container-lowest);
      border-color: var(--hub-color-role-primary);
      box-shadow: inset 0 0 0 1px var(--hub-color-role-primary);
    }
  }

  .inputWrap {
    cursor: text;
    display: flex;
    align-items: center;
    width: 100%;
    gap: 8px;
    padding: 0 12px;
    height: 100%;
  }

  .searchIcon {
    flex: none;
    color: var(--hub-color-content-on-surface-variant);
  }

  .input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    font-size: 14px;
    color: var(--hub-color-content-on-surface);

    &::placeholder {
      color: var(--hub-color-content-on-surface-variant);
    }
  }

  .kbd {
    flex: none;
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 6px;
    border-radius: 4px;
    background: var(--hub-color-surface);
    font-family: inherit;
    font-size: var(--hub-type-body-small-size);
    white-space: nowrap;
    font-weight: normal;
    color: var(--hub-color-content-on-surface-variant);
    border: 1px solid var(--hub-color-outline-variant);
  }

  @container (max-width: 155px) {
    .kbd { display: none; }
  }

  @container (max-width: 120px) {
    .inputWrap { padding: 0 6px; }
    .searchIcon { display: none; }
  }
</style>

<style lang="scss">
  .combobox {
    width: 100%;
    min-width: 0;
    height: 100%;
  }

  .comboboxContent {
    width: var(--reka-combobox-trigger-width);
    max-height: 320px;
    overflow-y: auto;
    overflow-x: hidden;
    background: #fff;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 4px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    z-index: 9999;
  }

  .empty {
    padding: 24px 12px;
    text-align: center;
    font-size: 13px;
    color: #A0A8B8;
  }

  .comboboxLabel {
    padding: 8px 10px 4px;
    font-size: 11px;
    font-weight: 600;
    color: #A0A8B8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .comboboxItem {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px;
    border-radius: 6px;
    font-size: 13px;
    cursor: pointer;
    outline: none;

    &[data-highlighted] {
      background: #E8EFFD;
    }

    .tabTitle {
      flex: 0 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #1A202C;
      font-weight: 500;
    }

    .tabUrl {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #A0A8B8;
      font-size: 12px;
    }

    .indicator {
      margin-left: auto;
      flex: none;
      color: #1372FD;
    }
  }
</style>
