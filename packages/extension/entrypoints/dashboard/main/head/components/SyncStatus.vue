<script setup lang="ts">
import { Cloud } from '@lucide/vue'
import { HubIconButton } from '@hubtab/ui'
import { useI18n } from 'vue-i18n'

defineOptions({ name: 'SyncStatus' })
const { t } = useI18n()
</script>

<template>
  <HubIconButton :icon="Cloud" :label="t('sync.unavailable')" aria-disabled="true" />
</template>
