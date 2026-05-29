<template>
  <button class="shareButton" type="button" :title="t('share.title')" :aria-label="t('share.title')">
    <Share2 :size="16" />
  </button>
</template>

<script setup lang="ts">
import { Share2 } from '@lucide/vue';
import { useI18n } from 'vue-i18n';

defineOptions({ name: 'ShareButton' });

const { t } = useI18n()
</script>

<style lang="scss" scoped>
  .shareButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    cursor: pointer;
    color: #a0a8b8;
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
</style>
