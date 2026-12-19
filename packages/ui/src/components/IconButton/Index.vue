<script setup lang="ts">
import type { Component } from "vue";
import type { HubButtonType } from "../Button";
import HubTooltip from "../Tooltip/Index.vue";

defineOptions({ name: "HubIconButton", inheritAttrs: false });

export type HubIconButtonSize = "xs" | "sm" | "md";

export interface HubIconButtonProps {
  icon: Component;
  label: string;
  size?: HubIconButtonSize;
  iconSize?: number;
  tooltip?: boolean;
  disabled?: boolean;
  type?: HubButtonType;
}

withDefaults(defineProps<HubIconButtonProps>(), {
  size: "md",
  tooltip: true,
  type: "button",
});
</script>

<template>
  <HubTooltip :label="label" :disabled="!tooltip || disabled">
    <button
      :type="type"
      :aria-label="label"
      v-bind="$attrs"
      :disabled="disabled"
      class="hub-icon-button"
      :class="`hub-icon-button--${size}`"
    >
      <component :is="icon" :size="iconSize ?? (size === 'xs' ? 16 : 20)" aria-hidden="true" />
    </button>
  </HubTooltip>
</template>

<style scoped lang="scss">
.hub-icon-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  box-sizing: border-box;
  width: var(--button-size);
  height: var(--button-size);
  padding: 0;
  border: 0;
  border-radius: var(--hub-corner-small); // 8px
  cursor: pointer;

  &--xs {
    --button-size: 24px;
    border-radius: var(--hub-corner-extra-small); // 4px
  }

  &--sm {
    --button-size: 28px;
  }

  &--md {
    --button-size: 32px;
  }

  &:disabled {
    cursor: default;
    opacity: 0.38;
  }

  color: var(--hub-color-content-on-surface-variant);
  background: transparent;
  transition:
    background-color 120ms cubic-bezier(0.2, 0, 0, 1),
    color 120ms cubic-bezier(0.2, 0, 0, 1);

  &:enabled:hover {
    background: color-mix(
      in srgb,
      var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
      transparent
    );
    color: var(--hub-color-content-on-surface);
  }

  &:enabled:active {
    background: color-mix(
      in srgb,
      var(--hub-color-content-on-surface) var(--hub-state-pressed-opacity),
      transparent
    );
    color: var(--hub-color-content-on-surface);
    transition-duration: 0s; // 按下立即反馈，松开 120ms 过渡
  }

  &:focus-visible {
    background: color-mix(
      in srgb,
      var(--hub-color-content-on-surface) var(--hub-state-focus-opacity),
      transparent
    );
    color: var(--hub-color-content-on-surface);
    outline: 2px solid var(--hub-color-role-primary);
    outline-offset: 2px;
  }
}
</style>
