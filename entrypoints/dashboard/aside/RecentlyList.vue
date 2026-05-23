<template>
  <div class="groupContainer">
    <div class="group group_act">
      <Layers class="icon" :size="20" />
      <span class="txt">全部</span>
      <span class="num">128</span>
    </div>

    <div class="group">
      <Clock class="icon" :size="20" />
      <span class="txt">最近收纳</span>
      <span class="num">36</span>
    </div>

    <div class="group">
      <Star class="icon" :size="20" />
      <span class="txt">收藏</span>
      <span class="num">12</span>
    </div>
  </div>
</template>

<script setup>
import { Clock, Layers, Star } from '@lucide/vue';

defineOptions({
  name: 'RecentlyList'
})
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
