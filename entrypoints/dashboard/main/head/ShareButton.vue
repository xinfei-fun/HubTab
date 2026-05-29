<template>
  <button class="shareButton" type="button" title="分享" aria-label="分享">
    <Share2 :size="16" />
  </button>
</template>

<script setup>
import { Share2 } from '@lucide/vue';

defineOptions({ name: 'ShareButton' });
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
