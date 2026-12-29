<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PanelLeft, PanelRight } from '@lucide/vue'
import { HubIconButton } from '@hubtab/ui'
import { useLayout } from '@/composables/useLayout'
import { useTabGroups } from '@/composables/useTabGroups'
import { useCategories } from '@/composables/useCategories'
import { getCategoryDisplayName } from '@/composables/useI18n'
import SearchBox from './components/SearchBox.vue'
import SyncStatus from './components/SyncStatus.vue'

defineOptions({ name: 'TopBar' })

const { t } = useI18n()
const { asideCollapsed, rightCollapsed, toggleAside, toggleRight } = useLayout()
const { activeNav } = useTabGroups()
const { list } = useCategories()

const title = computed(() => {
  const id = activeNav.value
  if (['overview', 'recent', 'favorites'].includes(id)) return t('nav.' + id)
  const space = list.value.find(item => item.id === id)
  return space ? getCategoryDisplayName(space) : t('nav.overview')
})
</script>

<template>
  <header class="topbar">
    <div class="leading">
      <HubIconButton
        :icon="PanelLeft" :label="t(asideCollapsed ? 'layout.expandLeft' : 'layout.collapseLeft')"
        aria-controls="dashboard-aside" :aria-expanded="!asideCollapsed" @click="toggleAside"
      />
      <h1 :title="title">{{ title }}</h1>
    </div>
    <SearchBox />
    <div class="trailing">
      <SyncStatus />
      <HubIconButton
        :icon="PanelRight" :label="t(rightCollapsed ? 'layout.expandRight' : 'layout.collapseRight')"
        aria-controls="dashboard-right" :aria-expanded="!rightCollapsed" @click="toggleRight"
      />
    </div>
  </header>
</template>

<style scoped lang="scss">
.topbar {
  display: flex;
  padding-inline: var(--hub-spacing-4);
  align-items: center;
  gap: var(--hub-spacing-2);
  flex: none;
  height: var(--hub-spacing-16);
  border-bottom: 1px solid var(--hub-color-outline-variant);
}

.leading, .trailing {
  display: flex;
  align-items: center;
  min-width: 0;
}

.leading {
  flex: 1 0 0;
  min-width: var(--hub-control-height-sm);
  gap: var(--hub-spacing-2);
}

h1 {
  margin: 0;
  min-width: 0;
  font-size: 18px;
  line-height: var(--hub-type-title-medium-line-height);
  font-weight: bold;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trailing {
  flex: none;
  gap: var(--hub-spacing-1);
}

@container dashboard-main (max-width: 360px) {
  h1 { display: none; }
  .topbar { padding-inline: var(--hub-spacing-2); }
}
</style>
