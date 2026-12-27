<script setup lang="ts">
import type { Component } from "vue";
import type { HubComponentSize } from "../../types";
import type { HubButtonType } from "../Button";
import { HubTooltip } from "../Tooltip";

defineOptions({ name: "HubIconButton", inheritAttrs: false });

export type HubIconButtonSize = HubComponentSize;
export type HubIconButtonVariant = "standard" | "filled" | "tonal" | "outlined";

export interface HubIconButtonProps {
  icon: Component;
  label: string;
  size?: HubIconButtonSize;
  variant?: HubIconButtonVariant;
  iconSize?: number;
  tooltip?: boolean;
  disabled?: boolean;
  type?: HubButtonType;
}

withDefaults(defineProps<HubIconButtonProps>(), {
  size: "sm",
  variant: "standard",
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
      :class="[`hub-icon-button--${size}`, `hub-icon-button--${variant}`]"
    >
      <component
        :is="icon"
        class="button-glyph"
        :style="iconSize == null ? undefined : { '--glyph': iconSize + 'px' }"
        aria-hidden="true"
      />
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

  position: relative;
  background: transparent;
  color: var(--hub-color-content-on-surface-variant);
  --glyph: var(--hub-icon-size-md); // 20px

  .button-glyph {
    width: var(--glyph);
    height: var(--glyph);
    flex: none;
  }

  &--xxs {
    --button-size: var(--hub-control-height-xxs); // 24px
    --glyph: var(--hub-icon-size-sm); // 16px
    border-radius: var(--hub-corner-extra-small); // 4px
  }

  &--xs { --button-size: var(--hub-control-height-xs); } // 28px
  &--sm { --button-size: var(--hub-control-height-sm); } // 32px
  &--md { --button-size: var(--hub-control-height-md); } // 36px

  &--lg {
    --button-size: var(--hub-control-height-lg); // 40px
    --glyph: var(--hub-icon-size-lg); // 24px
  }

  &--standard {
    transition: color 120ms ease;

    &:enabled:is(:hover, :focus-visible, :active) {
      color: var(--hub-color-content-on-surface);
    }

    &:active { transition-duration: 0s; }
  }

  &--filled {
    background: var(--hub-color-role-primary);
    color: var(--hub-color-role-on-primary);
  }

  &--tonal {
    background: var(--hub-color-container-secondary);
    color: var(--hub-color-container-on-secondary);
  }

  &--outlined {
    box-shadow: inset 0 0 0 1px var(--hub-color-outline);
  }

  // 共用一个状态层，悬浮、聚焦和按下的透明度不会累加。
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    pointer-events: none;
    opacity: 0;
    transition: opacity 120ms ease;
  }

  &:enabled:hover::before { opacity: var(--hub-state-hover-opacity); } // 8%

  &:focus-visible {
    outline: 2px solid var(--hub-color-role-primary);
    outline-offset: 2px;

    &::before { opacity: var(--hub-state-focus-opacity); } // 10%
  }

  &:enabled:active::before {
    opacity: var(--hub-state-pressed-opacity); // 10%
    transition-duration: 0s;
  }

  &:disabled {
    cursor: default;
    color: color-mix(in srgb, var(--hub-color-content-on-surface) 38%, transparent);
    box-shadow: none;
  }

  &--filled:disabled, &--tonal:disabled {
    background: color-mix(in srgb, var(--hub-color-content-on-surface) 12%, transparent);
  }

  &--outlined:disabled {
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--hub-color-content-on-surface) 12%, transparent);
  }
}
</style>
