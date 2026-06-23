<template>
  <div class="userBlock">
    <div class="topDivider" />

    <button v-if="!isLoggedIn" class="trigger" type="button" @click="login">
      <AvatarRoot class="avatar placeholder">
        <AvatarFallback>
          <User :size="18" />
        </AvatarFallback>
      </AvatarRoot>
      <span class="name">{{ t('user.notLoggedIn') }}</span>
    </button>

    <PopoverRoot v-else v-model:open="openPopover">
      <PopoverTrigger class="trigger">
        <AvatarRoot class="avatar loggedIn">
          <AvatarImage :src="avatarUrl" :alt="userName" />
          <AvatarFallback>{{ userInitial }}</AvatarFallback>
        </AvatarRoot>
        <span class="name">{{ userName }}</span>
        <ChevronUp :size="14" class="chevron" :class="{ open: openPopover }" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent class="content" side="top" :side-offset="10" align="start" :avoid-collisions="false">
          <div class="profile">
            <AvatarRoot class="profileAvatar">
              <AvatarImage :src="avatarUrl" :alt="userName" />
              <AvatarFallback>{{ userInitial }}</AvatarFallback>
            </AvatarRoot>
            <div class="profileMeta">
              <span class="profileName">{{ userName }}</span>
              <span class="profilePlan">{{ t('user.freePlan') }}</span>
            </div>
          </div>
          <Separator class="separator" />
          <div class="menuItem" @click="onUpgrade">
            <Crown :size="16" />
            <span>{{ t('user.upgradePro') }}</span>
          </div>
          <div class="menuItem" @click="onSettings">
            <Settings :size="16" />
            <span>{{ t('user.settings') }}</span>
          </div>
          <Separator class="separator" />
          <div class="menuItem danger" @click="onLogout">
            <LogOut :size="16" />
            <span>{{ t('user.logout') }}</span>
          </div>
          <PopoverArrow class="arrow" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { ChevronUp, Crown, LogOut, Settings, User } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
  Separator,
} from 'reka-ui';

defineOptions({ name: 'UserBlock' });

const { t } = useI18n()

const isLoggedIn = ref(false);
const userName = ref('Zhang San');
const userInitial = ref('ZS');
const avatarUrl = ref('');
const openPopover = ref(false);

function login() {
  isLoggedIn.value = true;
}

function onUpgrade() {
  openPopover.value = false;
}

function onSettings() {
  openPopover.value = false;
}

function onLogout() {
  openPopover.value = false;
  nextTick(() => {
    isLoggedIn.value = false;
  });
}
</script>

<style lang="scss" scoped>
  .userBlock {
    margin-top: auto;
    padding-bottom: 0;
  }

  .topDivider {
    height: 1px;
    margin-bottom: 4px;
    background: #E2E8F0;
  }

  .trigger {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 40px;
    padding: 0 12px;
    border: 0;
    cursor: pointer;
    border-radius: 8px;
    background: transparent;
    font: inherit;
    text-align: left;
    user-select: none;
    color: #6B7689;
    transition: background-color 0.2s, color 0.2s;

    &:hover {
      background: rgba(232, 239, 253, 0.5);
    }

    &:focus-visible {
      outline: 2px solid rgba(19, 114, 253, 0.3);
      outline-offset: 2px;
    }

    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
      overflow: hidden;

      &.placeholder {
        background: #E2E8F0;
        color: #A0A8B8;
      }

      &.loggedIn {
        background: #E8EFFD;
        color: #1372FD;
        font-size: 13px;
        font-weight: 700;
      }
    }

    .name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 500;
    }

    .chevron {
      flex: none;
      color: #A0A8B8;
      transition: transform 0.2s;

      &.open {
        transform: rotate(180deg);
      }
    }
  }
</style>

<style lang="scss">
  .content {
    width: var(--reka-popper-anchor-width);
    min-width: 196px;
    background: #fff;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 6px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    z-index: 10000;
  }

  .profile {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px 10px;
  }

  .profileAvatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    flex: none;
    overflow: hidden;
    border-radius: 50%;
    background: #E8EFFD;
    color: #1372FD;
    font-size: 13px;
    font-weight: 700;
  }

  .profileMeta {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 2px;
  }

  .profileName {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    font-weight: 600;
    color: #1A202C;
  }

  .profilePlan {
    font-size: 12px;
    color: #A0A8B8;
  }

  .menuItem {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 6px;
    font-size: 13px;
    color: #4A5568;
    cursor: pointer;
    user-select: none;
    outline: none;

    &:hover {
      background: #F7FAFC;
    }

    &.danger {
      color: #EF4444;

      &:hover {
        background: #FEF2F2;
      }
    }
  }

  .separator {
    height: 1px;
    margin: 4px;
    background: #E2E8F0;
  }

  .arrow {
    fill: #fff;
    stroke: #E2E8F0;
  }
</style>
