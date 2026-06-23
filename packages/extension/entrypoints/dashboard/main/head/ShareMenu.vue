<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger class="trigger" :title="t('menu.moreActions')">
      <Share2 :size="18" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="menu" side="bottom" align="end" :side-offset="4">
        <DropdownMenuItem class="menuItem" @click="onExportAll">
          <Download :size="14" />
          <span>{{ t('menu.exportAll') }}</span>
        </DropdownMenuItem>
        <DropdownMenuItem class="menuItem" @click="onImport">
          <Upload :size="14" />
          <span>{{ t('menu.importTabs') }}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator class="separator" />
        <DropdownMenuItem class="menuItem" @click="onShare">
          <Share2 :size="14" />
          <span>{{ t('menu.shareLink') }}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import { Download, Share2, Upload } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui';
import { useExportImport } from '@/composables/useExportImport';
import { useShare } from '@/composables/useShare';

defineOptions({ name: 'ShareMenu' });

const { t } = useI18n();
const { exportAll, openImportDialog } = useExportImport();
const { open: openShareDialog } = useShare();

function onExportAll() {
  exportAll();
}

function onShare() {
  openShareDialog(null);
}

function onImport() {
  openImportDialog();
}
</script>

<style lang="scss" scoped>
  .trigger {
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

<style lang="scss">
  .menu {
    min-width: 160px;
    background: #fff;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 4px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    z-index: 10001;
  }

  .menuItem {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 6px;
    font-size: 13px;
    color: #4A5568;
    cursor: pointer;
    outline: none;

    &[data-highlighted] {
      background: #F7FAFC;
    }

    &[data-disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  .separator {
    height: 1px;
    margin: 4px;
    background: #E2E8F0;
  }
</style>
