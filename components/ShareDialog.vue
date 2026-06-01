<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="content">
        <!-- Header -->
        <div class="header">
          <DialogTitle class="title">{{ titleText }}</DialogTitle>
          <DialogClose class="closeBtn">
            <X :size="18" />
          </DialogClose>
        </div>
        <div class="divider"></div>

        <!-- Body -->
        <div class="body">
          <p class="metadata">{{ metadataText }}</p>

          <div class="formArea">
            <div class="combox">
              <input
                class="urlInput"
                type="text"
                v-model="cachedUrl"
                :placeholder="t('share.urlPlaceholder')"
              />
              <div class="comboxActions">
                <button class="iconBtn" :class="{ copied: copyDone }" :title="t('share.copyLink')" @click="onCopy">
                  <Check v-if="copyDone" :size="16" class="copyCheck" />
                  <Clipboard v-else :size="16" />
                </button>
                <button class="iconBtn" :title="t('share.regenerate')" @click="onRegenerate">
                  <RefreshCw :size="16" :class="{ spinning: loading }" />
                </button>
              </div>
            </div>

            <div class="passcodeSection">
              <div class="combox" :class="{ passcodeComboxError: passcodeError }">
                <input id="passcode" class="passInput" type="text" inputmode="numeric" maxlength="4" pattern="[0-9]*"
                  autocomplete="off" v-model="passcode" :placeholder="t('share.passcodePlaceholder')" />
                <SwitchRoot v-model="usePasscode" class="switch">
                  <SwitchThumb class="switchThumb" />
                </SwitchRoot>
              </div>
              <span class="passError" :class="{ visible: passcodeError }">{{ passcodeError || '&nbsp;' }}</span>
            </div>
          </div>



          <div class="footer">
            <span class="expire">{{ t('share.linkExpire') }}</span>
            <button class="copyBtn" @click="onCopy">{{ t('share.copyLink') }}</button>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { Check, Clipboard, RefreshCw, X } from '@lucide/vue';
  import {
    DialogClose,
    DialogContent,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    SwitchRoot,
    SwitchThumb,
  } from 'reka-ui';
  import { useTabGroups } from '@/composables/useTabGroups';
  import { useTabs } from '@/composables/useTabs';
  import { useCategories } from '@/composables/useCategories';
  import { getCategoryDisplayName } from '@/composables/useI18n';
  import { useShare } from '@/composables/useShare';

  defineOptions({ name: 'ShareDialog' });

  const { t } = useI18n();

  const {
    isOpen,
    shareGroupId,
    loading,
    cachedUrl,
    passcode,
    usePasscode,
    passcodeError,
    createLink,
    copyLink,
  } = useShare();

  const { allGroups } = useTabGroups();
  const { getTabsByGroup } = useTabs();
  const { list: categories } = useCategories();

  const copyDone = ref(false);
  let copyTimer: ReturnType<typeof setTimeout> | null = null;

  const isAllMode = computed(() => shareGroupId.value === null);

  const titleText = computed(() => (isAllMode.value ? t('share.allGroups') : t('share.singleGroup')));

  const metadataText = computed(() => {
    if (isAllMode.value) {
      const groupCount = allGroups.value.length;
      let totalTabs = 0;
      for (const g of allGroups.value) {
        totalTabs += getTabsByGroup(g.id).length;
      }
      return `${t('share.groupCount', { count: groupCount })} · ${t('share.tabCount', { count: totalTabs })}`
    }
    const group = allGroups.value.find(g => g.id === shareGroupId.value);
    if (!group) return '';
    const tabs = getTabsByGroup(group.id);
    const cat = categories.value.find(c => c.id === group.categoryId);
    const d = new Date(group.createdAt);
    const date = d.toISOString().slice(0, 10);
    const time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const catName = cat ? getCategoryDisplayName(cat.id, cat.name) : '';
    return `${date} ${time} · ${catName} · ${t('share.tabCount', { count: tabs.length })}`;
  });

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
    box-shadow: 0 8px 36px rgba(0, 0, 0, 0.14);
    z-index: 10011;
    outline: none;
  }

  // ---- header ----

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 28px;
  }

  .title {
    font-size: 16px;
    font-weight: 700;
    color: #1a202c;
    margin: 0;
  }

  .closeBtn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: #a0a8b8;
    cursor: pointer;
    flex: none;

    &:hover {
      background: #f1f5f9;
      color: #4a5568;
    }
  }

  .divider {
    height: 1px;
    background: #edf0f3;
  }

  // ---- body ----

  .body {
    padding: 20px 28px 24px;
  }

  .metadata {
    font-size: 12px;
    color: #a0a8b8;
    margin: 0 0 16px;
  }

  // ---- form area ----

  .formArea {
    background: #f8f9fb;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .combox {
    display: flex;
    align-items: center;
    background: #fff;
    border: 1px solid #edf0f3;
    border-radius: 8px;
    padding: 0 12px;
    height: 40px;
  }

  // ---- url combox ----

  .urlInput {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-size: 13px;
    font-family: "SF Mono", "Cascadia Code", "Fira Code", monospace;
    color: #1372FD;
    padding: 0;

    &::placeholder {
      color: #a0a8b8;
      font-family: inherit;
    }
  }

  .comboxActions {
    display: flex;
    gap: 2px;
    flex: none;
    margin-left: 8px;
  }

  .iconBtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    cursor: pointer;
    color: #a0a8b8;
    transition: background-color 0.15s, color 0.15s;

    &:hover {
      background: #E8EFFD;
      color: #1372FD;
    }

    &.copied {
      color: #22c55e;
      background: #f0fdf4;
    }
  }

  .copyCheck {
    color: #22c55e;
  }

  .spinning {
    animation: spin 0.8s linear infinite;
  }

  // ---- passcode combox ----

  .passInput {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-size: 13px;
    color: #1a202c;
    font-family: inherit;

    &::placeholder {
      color: #a0a8b8;
    }
  }

  .passcodeComboxError {
    border-color: #ef4444;
  }

  .passcodeSection {
    display: flex;
    flex-direction: column;
  }

  .passError {
    padding-left: 4px;
    font-size: 12px;
    line-height: 18px;
    color: #ef4444;
    max-height: 0;
    opacity: 0;
    overflow: hidden;
    margin-top: 0;
    transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                margin-top 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &.visible {
      max-height: 20px;
      opacity: 1;
      margin-top: 4px;
    }
  }

  .switch {
    all: unset;
    width: 36px;
    height: 20px;
    background: #d1d5db;
    border-radius: 10px;
    position: relative;
    cursor: pointer;
    transition: background 0.15s;
    flex: none;

    &[data-state="checked"] {
      background: #1372FD;
    }
  }

  .switchThumb {
    display: block;
    width: 16px;
    height: 16px;
    background: #fff;
    border-radius: 50%;
    position: absolute;
    top: 2px;
    left: 2px;
    transition: transform 0.15s;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

    [data-state="checked"] & {
      transform: translateX(16px);
    }
  }

  // ---- footer ----

  .footer {
    margin-top: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .expire {
    font-size: 11px;
    color: #bcc3cd;
  }

  .copyBtn {
    height: 32px;
    padding: 0 14px;
    border: none;
    border-radius: 6px;
    background: #1372FD;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
    flex: none;

    &:hover {
      background: #0d5edb;
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }
</style>
