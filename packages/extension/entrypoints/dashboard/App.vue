<script setup lang="ts">
import { TooltipProvider } from 'reka-ui';
import { computed } from 'vue';
import { useTabGroups } from '@/composables/useTabGroups';
import { useFavoriteLinks } from '@/composables/useFavoriteLinks';
import { useCategories } from '@/composables/useCategories';
import '@/composables/useSeed';
import LogoBar from './aside/LogoBar.vue';
import QuickNav from './aside/QuickNav.vue';
import CategoryList from './aside/CategoryList.vue';
// import UserBlock from './aside/UserBlock.vue';
import SearchBox from './main/head/SearchBox.vue';
import ShareMenu from './main/head/ShareMenu.vue';
import LocaleSwitcher from './main/head/LocaleSwitcher.vue';
import TabList from './main/content/TabList.vue';
import DetailPanel from './main/content/DetailPanel.vue';
import OverviewPanel from './main/content/OverviewPanel.vue';
import EmptyListState from './main/content/EmptyListState.vue';
import Footer from './main/footer/Footer.vue';
import ShareDialog from '@/components/ShareDialog.vue';
import ImportDialog from '@/components/ImportDialog.vue';

import { seedMockData } from '@/composables/useSeed';

defineOptions({ name: 'App' })

const { activeNav, setNav, displayedGroups } = useTabGroups()
const { seedDefaults } = useCategories()

const showOverview = computed(() => activeNav.value === 'overview')
const { favoriteLinks } = useFavoriteLinks()
const listIsEmpty = computed(() => displayedGroups.value.length === 0
  && (activeNav.value !== 'favorites' || favoriteLinks.value.length === 0))

seedDefaults()
</script>

<template>
  <div class="container">
    <aside class="aside">
      <LogoBar />
      <QuickNav :active="activeNav" @nav-click="setNav" />
      <CategoryList :active="activeNav" @nav-click="setNav" />
      <!-- <UserBlock /> -->
    </aside>
    <main class="main">
      <header class="header">
        <SearchBox />
        <div class="header-right">
          <LocaleSwitcher />
          <ShareMenu />
        </div>
      </header>
      <article class="article">
        <OverviewPanel v-if="showOverview" />
        <EmptyListState v-else-if="listIsEmpty" :favorites="activeNav === 'favorites'" />
        <template v-else>
          <TooltipProvider :delay-duration="300">
            <TabList class="left" />
          </TooltipProvider>
          <DetailPanel class="right" />
        </template>
      </article>
      <Footer />
    </main>
    <ShareDialog />
    <ImportDialog />
  </div>
</template>

<style scoped lang="scss">
  .container {
    width: 100%;
    display: flex;
    flex-direction: row;
    height: max(100vh, 600px);
    overflow: hidden;

    .aside {
      width: 256px;
      padding-inline: 16px;
      padding-block: 0 4px;
      flex: none;
      background-color: #f7f9fe;
      box-shadow: 2px 0 2px #F2F6FA;
      display: flex;
      flex-direction: column;
    }

    .main {
      flex: 1;
      min-width: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      background: #f8f9fb;

      &::-webkit-scrollbar {
        width: 10px;
      }

      &::-webkit-scrollbar-track {
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        background: rgba(15, 23, 42, 0.18);
        background-clip: content-box;
        border: 3px solid transparent;
        border-radius: 999px;
      }

      &::-webkit-scrollbar-thumb:hover {
        background-color: rgba(15, 23, 42, 0.32);
      }

      scrollbar-width: thin;
      scrollbar-color: rgba(15, 23, 42, 0.24) transparent;

      .header {
        flex: none;
        position: sticky;
        top: 0;
        z-index: 10;
        height: 64px;
        padding: 12px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: rgba(248, 249, 251, 0.88);
        backdrop-filter: blur(8px);

        .header-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: none;
        }
      }

      article {
        flex: 1;
        padding-top: 24px;
        padding-inline: 24px;
        display: flex;
        gap: 16px;

        .left {
          flex: 1;
          min-width: 0;
        }

        .right {
          width: 320px;
          position: sticky;
          top: 88px;
          height: calc(100vh - 138px);
          flex: none;
          align-self: flex-start;
        }
      }

    }
  }
</style>
