<template>
    <div class="tabList">
        <TabsCard v-for="group in displayedGroups" :key="group.id" :group="group" />
    </div>
</template>

<script setup>
import { useTabGroups } from '@/composables/useTabGroups';
import TabsCard from './TabsCard.vue';

const { displayedGroups } = useTabGroups()
</script>

<style lang="scss" scoped>
.tabList {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
}


</style>