<template>
  <div class="empty">
    <BrushCleaning :size="40" stroke-width="1.2" class="empty-icon" />
    <span class="empty-title">暂无标签组</span>
    <span class="empty-desc">点击扩展图标即可收纳标签</span>
  </div>
</template>

<script setup lang="ts">
import { BrushCleaning } from '@lucide/vue';

defineOptions({ name: 'EmptyListState' });
</script>

<style lang="scss" scoped>
.empty {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 60px 24px;
}

.empty-icon {
  color: #CBD5E1;
}

.empty-title {
  font-size: 15px;
  font-weight: 600;
  color: #4A5568;
}

.empty-desc {
  font-size: 13px;
  color: #A0A8B8;
  text-align: center;
}
</style>
