<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger class="trigger" title="更多操作">
      <Download :size="18" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent class="menu" side="bottom" align="end" :side-offset="4">
        <DropdownMenuItem class="menuItem" @click="onExportAll">
          <Download :size="14" />
          <span>导出全部标签</span>
        </DropdownMenuItem>
        <DropdownMenuItem class="menuItem" @click="onImport">
          <Upload :size="14" />
          <span>导入书签</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator class="separator" />
        <DropdownMenuItem class="menuItem disabledItem" disabled>
          <Share2 :size="14" />
          <span>生成分享链接</span>
          <span class="badge">即将上线</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>

  <input ref="fileInput" type="file" accept=".html,.htm" style="display: none" @change="onFileChange" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Download, Share2, Upload } from '@lucide/vue';
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui';
import { useExportImport } from '@/composables/useExportImport';

defineOptions({ name: 'ShareMenu' });

const { exportAll, importBookmarks } = useExportImport();
const fileInput = ref<HTMLInputElement>();

function onExportAll() {
  exportAll();
}

function onImport() {
  fileInput.value?.click();
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    importBookmarks(file);
    target.value = '';
  }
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

  .disabledItem {
    color: #A0A8B8;

    .badge {
      margin-left: auto;
      font-size: 11px;
      color: #A0A8B8;
    }
  }

  .separator {
    height: 1px;
    margin: 4px;
    background: #E2E8F0;
  }
</style>
