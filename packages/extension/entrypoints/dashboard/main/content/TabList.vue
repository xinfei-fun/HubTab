<template>
    <div class="tabList">
        <template v-if="activeNav === 'favorites' && favoriteLinks.length">
            <h3 v-if="displayedGroups.length">{{ t('favorites.links') }}</h3>
            <div class="links"><SavedLinkRow v-for="link in favoriteLinks" :key="link.url" :link="link" /></div>
            <h3 v-if="displayedGroups.length">{{ t('favorites.groups') }}</h3>
        </template>
        <TabsCard v-for="group in displayedGroups" :key="group.id" :group="group" />
    </div>
</template>

<script setup>
import { useTabGroups } from '@/composables/useTabGroups';
import TabsCard from './TabsCard.vue';

import { useFavoriteLinks } from '@/composables/useFavoriteLinks'
import { useI18n } from 'vue-i18n'
import SavedLinkRow from './SavedLinkRow.vue'

defineOptions({ name: 'TabList' })
const { t } = useI18n()
const { favoriteLinks } = useFavoriteLinks()
const { displayedGroups, activeNav } = useTabGroups()
</script>

<style lang="scss" scoped>
.links { background: white; border: 1px solid #edf0f3; border-radius: 12px; overflow: hidden; }
h3 { font-size: 14px; margin: 0; }
.tabList {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
}


</style>