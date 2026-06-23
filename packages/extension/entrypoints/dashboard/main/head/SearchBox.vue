<template>
  <div class="searchBox">
    <SelectRoot v-model="selectedGroup">
      <SelectTrigger class="selectTrigger">
        <component :is="currentGroupIcon" :size="15" class="groupIcon" />
        <SelectValue class="selectValue" :placeholder="currentGroup.label">
          {{ currentGroup.label }}
        </SelectValue>
        <SelectIcon class="chevron">
          <ChevronDown :size="12" />
        </SelectIcon>
      </SelectTrigger>

      <SelectPortal>
        <SelectContent class="selectContent" side="bottom" :side-offset="2" position="popper" position-strategy="fixed">


          <SelectItem v-for="group in groups" :key="group.value" :value="group.value" class="selectItem">
            <component :is="group.icon" :size="15" class="itemIcon" />
            <SelectItemText>{{ group.label }}</SelectItemText>
            <SelectItemIndicator class="indicator">
              <Check :size="14" />
            </SelectItemIndicator>
          </SelectItem>


        </SelectContent>
      </SelectPortal>
    </SelectRoot>

    <div class="divider" />

    <ComboboxRoot v-model="selectedTab" class="combobox">

      <ComboboxAnchor class="inputWrap">
        <Search :size="16" class="searchIcon" />
        <ComboboxInput ref="inputRef" v-model="searchQuery" class="input" :placeholder="t('search.placeholder')" />
        <kbd class="kbd">{{ shortcut }}</kbd>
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
import { computed, ref, watch } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import {
  Check,
  ChevronDown,
  Layers,
  Search,
} from '@lucide/vue';
import SmartImage from '@/components/SmartImage.vue';
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  SelectArrow,
  SelectContent,
  SelectGroup,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui';
import { useCategories, CATEGORY_ICONS } from '@/composables/useCategories';
import { useTabs } from '@/composables/useTabs';
import { getCategoryDisplayName } from '@/composables/useI18n';

defineOptions({ name: 'SearchBox' });

const { t } = useI18n()

const inputRef = ref<{ $el: HTMLElement } | null>(null);

const selectedGroup = ref('all');
const selectedTab = ref<{ url: string } | null>(null);
const searchQuery = ref('');

const iconMap: Record<string, typeof Layers> = {
  all: Layers,
  ...CATEGORY_ICONS,
}

const { list: categories } = useCategories()
const { searchTabs } = useTabs()

const groups = computed(() => [
  { value: 'all', label: t('category.all'), icon: Layers },
  ...categories.value.map(c => ({ value: c.id, label: getCategoryDisplayName(c), icon: iconMap[c.icon] || Layers })),
])

const currentGroupIcon = computed(() => {
  return groups.value.find(g => g.value === selectedGroup.value)?.icon ?? Layers;
});

const currentGroup = computed(() => {
  return groups.value.find(g => g.value === selectedGroup.value) ?? groups.value[0];
});

const filteredTabs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return searchTabs(q, selectedGroup.value).map(tab => ({
    id: tab.id,
    title: tab.title,
    url: tab.url,
    favicon: tab.favicon,
    domain: tab.domain,
  }));
});

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone/i.test(navigator.platform);
const shortcut = isMac ? '⌘K' : 'Ctrl+K';

onKeyStroke('k', (e) => {
  const isSearchShortcut = isMac ? e.metaKey : e.ctrlKey;

  if (!isSearchShortcut) return;

  e.preventDefault();
  inputRef.value?.$el?.focus?.();
});

onKeyStroke('Escape', (e) => {
  if (document.activeElement !== inputRef.value?.$el) return;
  (e.target as HTMLElement)?.blur();
  searchQuery.value = '';
});

watch(selectedTab, (tab) => {
  if (!tab) return
  window.open(tab.url, '_blank')
  searchQuery.value = ''
  selectedTab.value = null
})
</script>

<style lang="scss" scoped>
  .searchBox {
    display: flex;
    align-items: center;
    width: min(430px, 100%);
    height: 40px;
    background: #fff;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    overflow: hidden;
    transition: border-color 0.2s;

    &:focus-within {
      border-color: #1372FD;
      box-shadow: 0 0 0 3px rgba(19, 114, 253, 0.1);
    }
  }

  .selectTrigger {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 108px;
    height: 100%;
    padding: 0 12px;
    cursor: pointer;
    color: #4A5568;
    font-size: 13px;
    white-space: nowrap;
    background: transparent;
    border: none;
    outline: none;

    &:hover {
      background: #F7FAFC;
    }

    .groupIcon {
      flex: none;
      color: #A0A8B8;
    }

    .selectValue {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: left;
    }

    .chevron {
      flex: none;
      color: #A0A8B8;
    }
  }

  .divider {
    width: 1px;
    height: 22px;
    background: #E2E8F0;
    flex: none;
  }

  .inputWrap {
    display: flex;
    align-items: center;
    width: 322px;
    gap: 8px;
    padding: 0 12px;
    height: 100%;
  }

  .searchIcon {
    flex: none;
    color: #A0A8B8;
  }

  .input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    font-size: 14px;
    color: #1A202C;

    &::placeholder {
      color: #A0A8B8;
    }
  }

  .kbd {
    flex: none;
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 6px;
    border-radius: 4px;
    background: #EDF2F7;
    font-family: inherit;
    font-size: 11px;
    font-weight: 500;
    color: #718096;
    border: 1px solid #E2E8F0;
  }
</style>

<style lang="scss">
  .combobox {
    flex: auto;
    min-width: 0;
    height: 100%;
  }

  .selectContent {
    min-width: 160px;
    background: #fff;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 4px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    z-index: 9999;
  }

  .selectArrow {
    fill: #fff;
    stroke: #E2E8F0;
  }

  .selectItem {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 6px;
    font-size: 13px;
    color: #4A5568;
    cursor: pointer;
    outline: none;

    &[data-highlighted] {
      background: #E8EFFD;
      color: #1372FD;
    }

    .itemIcon {
      flex: none;
      color: #A0A8B8;
    }

    .indicator {
      margin-left: auto;
      color: #1372FD;
    }
  }

  .comboboxContent {
    width: min(430px, 100vw - 32px);
    min-width: 320px;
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
