<script setup lang="ts">
import { useLayout } from '@/composables/useLayout';
import '@/composables/useSeed';
import TopBar from './main/head/TopBar.vue';
import Sidebar from './aside/Sidebar.vue';
import ThisWindowPanel from './right/ThisWindowPanel.vue';
import ShareDialog from '@/components/ShareDialog.vue';
import ImportDialog from '@/components/ImportDialog.vue';

defineOptions({ name: 'App' })

const { asideCollapsed, rightCollapsed } = useLayout()
</script>

<template>
  <div class="page" :class="{ 'is-aside-collapsed': asideCollapsed, 'is-right-collapsed': rightCollapsed }">
    <div class="body">
      <aside id="dashboard-aside" class="aside">
        <Sidebar />
      </aside>

      <main class="main">
        <TopBar />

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


    container: dashboard-main / inline-size;

    .content {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: var(--hub-spacing-4) var(--hub-spacing-4) var(--hub-spacing-5);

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
