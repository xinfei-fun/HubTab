<template>
  <button class="localeBtn" type="button" @click="toggleLocale">
    <Globe :size="14" />
    <span class="localeLabel">{{ t('locale.switch') }}</span>
  </button>
</template>

<script setup lang="ts">
import { Globe } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import { setLocale, getCurrentLocale } from '@/composables/useI18n';

defineOptions({ name: 'LocaleSwitcher' });

const { t } = useI18n()

function toggleLocale() {
  const current = getCurrentLocale()
  setLocale(current === 'zh-CN' ? 'en' : 'zh-CN')
}
</script>

<style lang="scss" scoped>
.localeBtn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  color: #a0a8b8;
  font-size: 13px;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;

  &:hover {
    background: #F2F6FF;
    color: #1372FD;
  }

  &:focus-visible {
    outline: 2px solid rgba(19, 114, 253, 0.35);
    outline-offset: 2px;
  }
}

.localeLabel {
  white-space: nowrap;
}
</style>
