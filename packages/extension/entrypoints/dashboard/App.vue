<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useLayout } from '@/composables/useLayout';
import { HubTooltip } from '@hubtab/ui';
import { PanelLeft, PanelRight } from '@lucide/vue';
import '@/composables/useSeed';
import Sidebar from './aside/Sidebar.vue';
import SearchBox from './main/head/SearchBox.vue';
import ShareMenu from './main/head/ShareMenu.vue';
import LocaleSwitcher from './main/head/LocaleSwitcher.vue';
import ThisWindowPanel from './right/ThisWindowPanel.vue';
import ShareDialog from '@/components/ShareDialog.vue';
import ImportDialog from '@/components/ImportDialog.vue';

defineOptions({ name: 'App' })

const { t } = useI18n()
const { asideCollapsed, rightCollapsed, toggleAside, toggleRight } = useLayout()
</script>

<template>
  <div class="page" :class="{ 'is-aside-collapsed': asideCollapsed, 'is-right-collapsed': rightCollapsed }">
    <div class="body">
      <aside id="dashboard-aside" class="aside">
        <Sidebar />
      </aside>

      <main class="main">
        <header class="header">
          <div class="lead">
            <HubTooltip :label="t(asideCollapsed ? 'layout.expandLeft' : 'layout.collapseLeft')" side="bottom">
              <button type="button" class="icon-btn" :aria-label="t(asideCollapsed ? 'layout.expandLeft' : 'layout.collapseLeft')"
                aria-controls="dashboard-aside" :aria-expanded="!asideCollapsed" @click="toggleAside">
                <PanelLeft :size="16" />
              </button>
            </HubTooltip>
            <b class="space-name">工作</b>
          </div>
          <SearchBox class="query" />
          <div class="trail">
            <LocaleSwitcher />
            <ShareMenu />
            <HubTooltip :label="t(rightCollapsed ? 'layout.expandRight' : 'layout.collapseRight')" side="bottom">
              <button type="button" class="icon-btn" :aria-label="t(rightCollapsed ? 'layout.expandRight' : 'layout.collapseRight')"
                aria-controls="dashboard-right" :aria-expanded="!rightCollapsed" @click="toggleRight">
                <PanelRight :size="16" />
              </button>
            </HubTooltip>
          </div>
        </header>

        <div class="content">
          <div class="placeholder">内容区（占位）</div>
        </div>
      </main>
    </div>

    <aside id="dashboard-right" class="right">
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

  // ===== 左栏外层：决定侧栏尺寸（宽高由这里给）=====
  .aside {
    flex: none;
    --sidebar-width: 256px;
    background: var(--hub-color-surface-container-low);
    width: var(--sidebar-width);
    @media (prefers-reduced-motion: no-preference) {
      transition: width 250ms cubic-bezier(0.2, 0, 0, 1);
    }
    min-height: 0;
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
  }

  // ===== 左栏折叠：宽度由外层容器决定 =====
  &.is-aside-collapsed {
    .aside {
      --sidebar-width: 64px;
      @media (prefers-reduced-motion: no-preference) { transition-duration: 200ms; }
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
