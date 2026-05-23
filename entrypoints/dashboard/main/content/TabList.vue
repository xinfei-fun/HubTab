<template>
    <div class="tabList">
        <TabsCard />
        <TabsCard />
        <TabsCard />
    </div>
</template>

<script setup>
import TabsCard from './TabsCard.vue';

</script>

<style lang="scss" scoped>
.tabList {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
}


</style>