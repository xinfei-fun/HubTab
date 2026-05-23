<template>
    <div>
        <Share2 />
        <CloudSync />
        <CloudCheck />
        <CloudOff />
        <CloudAlert />
        
    </div>
</template>

<script setup>
import { CloudAlert, CloudCheck, CloudOff, CloudSync } from '@lucide/vue'

defineOptions({
    name: 'UserBlock'
})

const syncStatus = ref(0)

</script>

<style lang="scss" scoped>

</style>