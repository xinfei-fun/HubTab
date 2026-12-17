<script setup lang="ts">
import { ref } from 'vue';
import { PanelLeft, PanelRight } from '@lucide/vue';
import { useTabGroups } from '@/composables/useTabGroups';
import { useCategories } from '@/composables/useCategories';
import '@/composables/useSeed';
import LogoBar from './aside/LogoBar.vue';
import QuickNav from './aside/QuickNav.vue';
import CategoryList from './aside/CategoryList.vue';
import SearchBox from './main/head/SearchBox.vue';
import ShareMenu from './main/head/ShareMenu.vue';
import LocaleSwitcher from './main/head/LocaleSwitcher.vue';
import ThisWindowPanel from './right/ThisWindowPanel.vue';
import ShareDialog from '@/components/ShareDialog.vue';
import ImportDialog from '@/components/ImportDialog.vue';

defineOptions({ name: 'App' })

const { activeNav, setNav } = useTabGroups()
const { seedDefaults } = useCategories()

const asideCollapsed = ref(false)
const rightCollapsed = ref(false)

seedDefaults()
</script>

<template>
  <div class="page" :class="{ 'is-aside-collapsed': asideCollapsed, 'is-right-collapsed': rightCollapsed }">
    <div class="body">
      <aside class="aside">
        <LogoBar />
        <QuickNav :active="activeNav" @nav-click="setNav" />
        <CategoryList :active="activeNav" @nav-click="setNav" />
      </aside>

      <main class="main">
        <header class="header">
          <div class="lead">
            <button class="icon-btn" aria-label="折叠左栏" @click="asideCollapsed = !asideCollapsed">
              <PanelLeft :size="16" />
            </button>
            <b class="space-name">工作</b>
          </div>
          <SearchBox class="query" />
          <div class="trail">
            <LocaleSwitcher />
            <ShareMenu />
            <button class="icon-btn" aria-label="切换右栏" @click="rightCollapsed = !rightCollapsed">
              <PanelRight :size="16" />
            </button>
          </div>
        </header>

        <div class="content">
          <div class="placeholder">内容区（占位）</div>
        </div>
      </main>
    </div>

    <aside class="right">
      <ThisWindowPanel />
    </aside>

    <ShareDialog />
    <ImportDialog />
  </div>
</template>

<style scoped lang="scss">
.page {
  display: flex;
  width: 100%;
  height: 100vh;
  min-height: 600px;
  box-sizing: border-box;
  gap: var(--hub-spacing-2);
  padding: var(--hub-spacing-2);
  overflow: hidden;
  background: var(--hub-color-surface-container);
  color: var(--hub-color-content-on-surface);
  font-family: var(--hub-type-body-medium-font);
  font-size: var(--hub-type-body-medium-size);
  font-weight: var(--hub-type-body-medium-weight);
  line-height: var(--hub-type-body-medium-line-height);
  letter-spacing: var(--hub-type-body-medium-letter-spacing);
  color-scheme: light;

  // ===== 主体卡片：左栏 + 主区共享边框 =====
  .body {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    overflow: hidden;
    background: var(--hub-color-surface);
    border: 1px solid var(--hub-color-outline-variant);
    border-radius: var(--hub-corner-medium);
  }

  // ===== 左栏（通高）=====
  .aside {
    flex: none;
    width: 256px;
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: var(--hub-spacing-4) var(--hub-spacing-3);
    background: var(--hub-color-surface-container-low);
    overflow: hidden;
  }

  // ===== 主区：header + 内容 =====
  .main {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 0 var(--hub-spacing-4) var(--hub-spacing-5);

    .header {
      flex: none;
      display: flex;
      align-items: center;
      gap: var(--hub-spacing-2);
      height: 61px;
      padding: 0 var(--hub-spacing-2);
      border-bottom: 1px solid
        color-mix(in srgb, var(--hub-color-outline-variant) 60%, transparent);

      .lead,
      .trail {
        display: flex;
        align-items: center;
        gap: var(--hub-spacing-2);
        min-width: 0;
        flex: none;
      }

      .query {
        margin-inline: auto;
      }

      .space-name {
        font-family: var(--hub-type-title-medium-font);
        font-size: var(--hub-type-title-medium-size);
        font-weight: 650;
        line-height: var(--hub-type-title-medium-line-height);
        white-space: nowrap;
      }

      .icon-btn {
        display: inline-grid;
        place-items: center;
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: var(--hub-corner-small);
        background: none;
        color: var(--hub-color-content-on-surface-variant);
        cursor: pointer;
        flex: none;

        &:hover {
          background: var(--hub-color-surface-container-high);
          color: var(--hub-color-content-on-surface);
        }
      }
    }

    .content {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding-top: var(--hub-spacing-4);
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--hub-color-content-on-surface) 24%, transparent)
        transparent;

      .placeholder {
        display: grid;
        place-items: center;
        height: 100%;
        min-height: 200px;
        color: var(--hub-color-content-on-surface-variant);
        font-family: var(--hub-type-body-small-font);
        font-size: var(--hub-type-body-small-size);
      }
    }
  }

  // ===== 右侧面板：卡片外、落在 page 灰底上 =====
  .right {
    flex: none;
    width: clamp(190px, 20%, 350px);
    min-width: 0;
    min-height: 0;
    padding: var(--hub-spacing-3);
    overflow-y: auto;
    color: var(--hub-color-content-on-surface-variant);
    scrollbar-width: thin;
  }

  // ===== 折叠态 =====
  &.is-aside-collapsed {
    .aside {
      width: 62px;
      padding-inline: 0;
      align-items: center;

      :deep(.title),
      :deep(.desc),
      :deep(.txt),
      :deep(.num),
      :deep(small) {
        display: none;
      }
    }
  }

  &.is-right-collapsed {
    padding: 0;
    gap: 0;

    .body {
      border: none;
      border-radius: 0;
    }

    .right {
      display: none;
    }
  }
}
</style>
