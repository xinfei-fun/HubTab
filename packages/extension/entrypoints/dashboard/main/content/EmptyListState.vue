<template>
  <div class="empty">
    <BrushCleaning :size="40" stroke-width="1.2" class="empty-icon" />
    <span class="empty-title">{{ t(favorites ? 'favorites.empty' : 'emptyList.title') }}</span>
    <span class="empty-desc">{{ t(favorites ? 'favorites.hint' : 'emptyList.desc') }}</span>
  </div>
</template>

<script setup lang="ts">
import { BrushCleaning } from '@lucide/vue';
import { useI18n } from 'vue-i18n';

defineOptions({ name: 'EmptyListState' });

defineProps<{ favorites: boolean }>()
const { t } = useI18n()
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
