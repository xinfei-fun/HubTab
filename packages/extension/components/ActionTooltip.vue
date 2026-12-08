<script setup lang="ts">
import { TooltipArrow, TooltipContent, TooltipPortal, TooltipRoot, TooltipTrigger } from 'reka-ui'

defineOptions({ name: 'ActionTooltip' })
defineProps<{ label: string; hideHint?: boolean }>()
</script>

<template>
  <TooltipRoot>
    <TooltipTrigger as-child :aria-label="label"><slot /></TooltipTrigger>
    <TooltipPortal v-if="!hideHint">
      <TooltipContent :aria-label="label" class="hubtab-action-tooltip" side="top" :side-offset="5">
        {{ label }}
        <TooltipArrow :width="8" :height="4" aria-hidden="true" />
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>

<style lang="scss">
.hubtab-action-tooltip {
  z-index: 10000;
  padding: 4px 8px;
  border-radius: 5px;
  --tooltip-background: #344054;
  background: var(--tooltip-background);
  fill: var(--tooltip-background);
  color: #fff;
  font-size: 12px;
  line-height: 1.4;
}
</style>
