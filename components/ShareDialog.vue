<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="content">
        <DialogTitle class="title">
          <Link :size="18" class="titleIcon" />
          <span>分享链接</span>
        </DialogTitle>

        <DialogDescription class="desc">
          复制以下链接发送给好友，即可查看你分享的标签页。
        </DialogDescription>

        <div class="urlRow">
          <div class="urlBox">
            <span v-if="loading" class="loadingText">正在生成链接...</span>
            <span v-else-if="cachedUrl" class="urlText">{{ cachedUrl }}</span>
            <span v-else class="urlPlaceholder">点击右侧按钮生成链接</span>
          </div>
          <div class="urlActions">
            <button
              class="urlBtn"
              :class="{ copied: copyDone }"
              :disabled="!cachedUrl"
              title="复制链接"
              @click="onCopy"
            >
              <Check v-if="copyDone" :size="16" class="copyCheck" />
              <Clipboard v-else :size="16" />
            </button>
            <button class="urlBtn" title="重新生成" @click="onRegenerate">
              <RefreshCw :size="16" :class="{ spinning: loading }" />
            </button>
          </div>
        </div>

        <div class="passRow">
          <input
            id="passcode"
            class="passInput"
            type="text"
            inputmode="numeric"
            maxlength="4"
            pattern="[0-9]*"
            autocomplete="off"
            :disabled="!usePasscode"
            v-model="passcode"
            placeholder="4位数字"
          />
          <label class="passCheck">
            <input type="checkbox" v-model="usePasscode" />
            <span class="passCheckLabel">启用访问密码</span>
          </label>
        </div>

        <p class="expire">链接 30 天后自动失效</p>

        <div class="actions">
          <DialogClose class="closeBtn">关闭</DialogClose>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Check, Clipboard, Link, RefreshCw } from '@lucide/vue';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';
import { useShare } from '@/composables/useShare';

defineOptions({ name: 'ShareDialog' });

const {
  isOpen,
  loading,
  cachedUrl,
  passcode,
  usePasscode,
  close,
  createLink,
  copyLink,
} = useShare();

const copyDone = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | null = null;

async function onCopy() {
  await copyLink();
  copyDone.value = true;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyDone.value = false }, 1500);
}

function onRegenerate() {
  createLink();
}

watch(isOpen, (val) => {
  if (val) {
    copyDone.value = false;
  }
});
</script>

<style lang="scss" scoped>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 10010;
  }

  .content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 420px;
    max-width: 90vw;
    background: #fff;
    border-radius: 14px;
    padding: 28px 28px 20px;
    box-shadow: 0 8px 36px rgba(0, 0, 0, 0.14);
    z-index: 10011;
    outline: none;
  }

  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 17px;
    font-weight: 700;
    color: #1a202c;
    margin-bottom: 12px;

    .titleIcon {
      color: #1372FD;
      flex: none;
    }
  }

  .desc {
    font-size: 13px;
    color: #718096;
    line-height: 1.5;
    margin-bottom: 20px;
  }

  .urlRow {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .urlBox {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    background: #f7f9fe;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0 14px;
    height: 34px;

    .urlText {
      flex: 1;
      min-width: 0;
      font-size: 13px;
      font-family: "SF Mono", "Cascadia Code", "Fira Code", monospace;
      color: #1372FD;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      user-select: all;
    }

    .urlPlaceholder {
      flex: 1;
      min-width: 0;
      font-size: 13px;
      color: #a0a8b8;
    }

    .loadingText {
      flex: 1;
      min-width: 0;
      font-size: 13px;
      color: #a0a8b8;
    }
  }

  .urlActions {
    display: flex;
    gap: 2px;
    flex: none;
  }

  .urlBtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    cursor: pointer;
    color: #a0a8b8;
    transition: background-color 0.15s, color 0.15s;

    &:hover:not(:disabled) {
      background: #E8EFFD;
      color: #1372FD;
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    &.copied {
      color: #22c55e;
      background: #f0fdf4;
    }

    .copyCheck {
      color: #22c55e;
    }
  }

  .spinning {
    animation: spin 0.8s linear infinite;
  }

  .passRow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 16px;

    .passInput {
      flex: 1;
      min-width: 0;
      height: 34px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 0 10px;
      font-size: 13px;
      color: #1a202c;
      outline: none;
      text-align: center;
      letter-spacing: 4px;
      font-family: inherit;

      &:focus {
        border-color: #1372FD;
        box-shadow: 0 0 0 2px rgba(19, 114, 253, 0.1);
      }

      &:disabled {
        background: #f1f5f9;
        color: #cbd5e1;
        cursor: not-allowed;
      }
    }

    .passCheck {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      flex: none;
      user-select: none;

      input {
        width: 15px;
        height: 15px;
        accent-color: #1372FD;
        cursor: pointer;
      }

      .passCheckLabel {
        font-size: 13px;
        color: #6B7689;
      }
    }
  }

  .expire {
    font-size: 12px;
    color: #a0a8b8;
    margin-top: 12px;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .closeBtn {
    height: 36px;
    padding: 0 24px;
    border: none;
    border-radius: 8px;
    background: #1372FD;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;

    &:hover {
      background: #0d5edb;
    }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
</style>
