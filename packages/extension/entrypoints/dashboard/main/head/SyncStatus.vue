<template>
  <div class="syncStatus">
    <button class="iconButton syncButton" type="button" :title="syncLabel" :aria-label="syncLabel" @click="cycleStatus">
      <span v-if="status === 0" class="syncingCloud">
        <Cloud :size="18" />
        <span class="syncRing" />
      </span>
      <CloudCheck v-else-if="status === 1" class="icon done" :size="18" />
      <CloudOff v-else-if="status === 2" class="icon offline" :size="18" />
      <CloudAlert v-else class="icon error" :size="18" />
    </button>

    <span class="divider" aria-hidden="true" />

    <button class="iconButton shareButton" type="button" :title="t('share.title')" :aria-label="t('share.title')">
      <Share2 :size="16" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Cloud, CloudAlert, CloudCheck, CloudOff, Share2 } from '@lucide/vue';
import { useI18n } from 'vue-i18n';

defineOptions({ name: 'SyncStatus' });

const { t } = useI18n()

const status = ref(2);

const syncKeys = ['sync.syncing', 'sync.synced', 'sync.offline', 'sync.failed']
const syncLabel = computed(() => t(syncKeys[status.value] ?? ''))

function cycleStatus() {
  status.value = (status.value + 1) % 4;
}
</script>

<style lang="scss" scoped>
  .syncStatus {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .iconButton {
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

    .icon {
      flex: none;
    }
  }

  .done {
    color: #22c55e;
  }

  .offline {
    color: #a0a8b8;
  }

  .error {
    color: #ef4444;
  }

  .syncingCloud {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    color: #1372FD;
  }

  .syncRing {
    position: absolute;
    inset: 1px;
    border: 1.5px solid rgba(19, 114, 253, 0.18);
    border-top-color: #1372FD;
    border-radius: 50%;
    animation: spin 0.9s linear infinite;
  }

  .divider {
    width: 1px;
    height: 18px;
    background: #E2E8F0;
  }

  @keyframes spin {
    100% { transform: rotate(360deg); }
  }
</style>
