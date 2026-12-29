<script setup lang="ts">
defineOptions({ name: 'LogoBar' })

defineProps<{
  collapsed?: boolean
}>()
</script>

<template>
  <div class="logobar">
    <img class="mark" src="@/assets/logo.svg" alt="HubTab" />
    <span v-show="!collapsed" class="name">HubTab</span>
  </div>
</template>

<style scoped lang="scss">
.logobar {
  width: 100%;
  height: 64px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--hub-spacing-2); // 8

  .mark {
    width: 32px;
    height: 32px;
    flex: none;
    object-fit: contain;
  }

  .name {
    font-family: var(--hub-type-title-medium-font);
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: #191c25;
    white-space: nowrap;
  }
}
</style>
