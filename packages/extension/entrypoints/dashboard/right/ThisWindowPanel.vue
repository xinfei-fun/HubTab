<script setup lang="ts">
defineOptions({ name: 'ThisWindowPanel' })
</script>

<template>
  <div class="dock-panel">
    <div class="dock-tabs">
      <span class="tab is-active">本窗口</span>
      <span class="tab">历史记录</span>
    </div>

    <div class="dock-placeholder">当前窗口标签（占位）</div>
  </div>
</template>

<style scoped lang="scss">
.dock-panel {
  display: flex;
  flex-direction: column;
  gap: var(--hub-spacing-3);
  min-height: 0;

  .dock-tabs {
    display: flex;
    align-items: center;
    gap: var(--hub-spacing-3);
    padding-bottom: var(--hub-spacing-3);
    border-bottom: 1px solid
      color-mix(in srgb, var(--hub-color-outline-variant) 60%, transparent);

    .tab {
      padding: var(--hub-spacing-1) var(--hub-spacing-2);
      border-radius: var(--hub-corner-small);
      font-family: var(--hub-type-label-medium-font);
      font-size: var(--hub-type-label-medium-size);
      font-weight: var(--hub-type-label-medium-weight);
      color: var(--hub-color-content-on-surface-variant);
      cursor: pointer;
      user-select: none;

      &.is-active {
        background: var(--hub-color-surface-variant);
        color: var(--hub-color-content-on-surface);
      }
    }
  }

  .dock-placeholder {
    color: var(--hub-color-content-on-surface-variant);
    font-family: var(--hub-type-body-small-font);
    font-size: var(--hub-type-body-small-size);
  }
}
</style>
