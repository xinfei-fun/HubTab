<template>
  <div class="groupContainer">
    <div class="group" :class="{ group_act: active === 'overview' }" @click="$emit('navClick', 'overview')">
      <ChartNoAxesCombined class="icon" :size="20" />
      <span class="txt">总揽</span>
    </div>

    <div class="group" :class="{ group_act: active === 'recent' }" @click="$emit('navClick', 'recent')">
      <Clock class="icon" :size="20" />
      <span class="txt">最近收纳</span>
      <span class="num">{{ counts.recent }}</span>
    </div>

    <div class="group" :class="{ group_act: active === 'favorites' }" @click="$emit('navClick', 'favorites')">
      <Star class="icon" :size="20" />
      <span class="txt">收藏</span>
      <span class="num">{{ counts.favorites }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChartNoAxesCombined, Clock, Star } from '@lucide/vue';
import { useTabGroups } from '@/composables/useTabGroups';

defineOptions({ name: 'QuickNav' })

defineProps<{
  active: string
}>()

defineEmits<{
  navClick: [nav: string]
}>()

const { counts } = useTabGroups()
</script>

<style lang="scss" scoped>
  .groupContainer {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .group {
      width: 100%;
      display: flex;
      padding-inline: 16px;
      padding-block: 13px;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      user-select: none;
      color: #6B7689;
      background-color: transparent;
      border-radius: 8px;

      &:hover {
        background-color: rgba(232, 239, 253, 0.5);
      }

      .icon {
        flex: none;
      }

      .txt {
        flex: 1;
        min-width: 0;
      }

      .num {
        flex: none;
        margin-left: auto;
      }
    }

    .group_act {
      color: #1372FD;
      background-color: #E8EFFD;

      &:hover {
        background-color: #E8EFFD;
      }
    }
  }
</style>
