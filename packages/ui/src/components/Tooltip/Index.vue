<script setup lang="ts">
import { TooltipArrow, TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from "reka-ui";

defineOptions({ name: "HubTooltip" });
defineProps<{ label: string; disabled?: boolean }>();
</script>

<template>
  <slot v-if="disabled" />
  <TooltipProvider v-else>
    <TooltipRoot>
      <TooltipTrigger as-child><slot /></TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="hub-tooltip" side="top" :side-offset="5">
          {{ label }}
          <TooltipArrow :width="8" :height="4" aria-hidden="true" />
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<style lang="scss">
.hub-tooltip {
  z-index: 10000;
  padding: var(--hub-spacing-1) var(--hub-spacing-2); // 4px 8px
  border-radius: var(--hub-corner-extra-small); // 4px
  background: var(--hub-color-inverse-surface);
  fill: var(--hub-color-inverse-surface);
  color: var(--hub-color-inverse-on-surface);
  font-size: var(--hub-type-body-small-size); // 12px
  line-height: var(--hub-type-body-small-line-height); // 16px
}
</style>
