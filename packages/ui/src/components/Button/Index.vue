<script setup lang="ts">
import type { Component } from "vue";
import type { HubComponentSize } from "../../types";

defineOptions({ name: "HubButton" });

export type HubButtonType = "button" | "submit" | "reset";
export type HubButtonVariant = "filled" | "tonal" | "elevated" | "outlined" | "text";
export type HubButtonTone = "default" | "danger";

export interface HubButtonProps {
  size?: HubComponentSize;
  variant?: HubButtonVariant;
  tone?: HubButtonTone;
  icon?: Component;
  trailingIcon?: Component;
  type?: HubButtonType;
  disabled?: boolean;
}

withDefaults(defineProps<HubButtonProps>(), {
  size: "md",
  variant: "filled",
  tone: "default",
  type: "button",
});
</script>

<template>
  <button
    class="hub-button"
    :class="[
      `hub-button--${size}`,
      `hub-button--${variant}`,
      { 'is-danger': tone === 'danger', 'has-leading': icon, 'has-trailing': trailingIcon },
    ]"
    :type="type"
    :disabled="disabled"
  >
    <component v-if="icon" :is="icon" class="button-glyph" aria-hidden="true" />
    <slot />
    <component v-if="trailingIcon" :is="trailingIcon" class="button-glyph" aria-hidden="true" />
  </button>
</template>

<style scoped lang="scss">
.hub-button {
  --accent: var(--hub-color-role-primary);
  --glyph: var(--hub-icon-size-md); // 20px
  --trim: 0px;
  --inset: calc(var(--pad) - var(--trim));

  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--hub-spacing-2); // 8px
  flex: none;
  white-space: nowrap;
  padding: 0;
  padding-inline: max(8px, var(--inset));
  border: 0;
  border-radius: var(--hub-corner-full); // 胶囊形
  background: transparent;
  color: var(--accent);
  font-family: var(--hub-type-label-large-font);
  font-size: var(--hub-type-label-large-size); // 14px
  line-height: var(--hub-type-label-large-line-height); // 20px
  font-weight: normal;
  cursor: pointer;

  .button-glyph {
    width: var(--glyph);
    height: var(--glyph);
    flex: none;
  }

  &--xxs, &--xs {
    --glyph: var(--hub-icon-size-sm); // 16px
    font-size: var(--hub-type-label-medium-size); // 12px
    line-height: var(--hub-type-label-medium-line-height); // 16px
    gap: var(--hub-spacing-1); // 4px
  }

  &--xxs {
    height: var(--hub-control-height-xxs); // 24px
    --pad: var(--hub-spacing-3); // 12px
  }

  &--xs {
    height: var(--hub-control-height-xs); // 28px
    --pad: var(--hub-spacing-4); // 16px
  }

  &--sm {
    height: var(--hub-control-height-sm); // 32px
    --pad: var(--hub-spacing-4); // 16px
  }

  &--md {
    height: var(--hub-control-height-md); // 36px
    --pad: var(--hub-spacing-5); // 20px
  }

  &--lg {
    height: var(--hub-control-height-lg); // 40px
    --pad: var(--hub-spacing-6); // 24px
  }

  &.has-leading {
    padding-inline-start: max(8px, calc(var(--inset) - var(--hub-spacing-1))); // 图标侧减 4px
  }

  &.has-trailing {
    padding-inline-end: max(8px, calc(var(--inset) - var(--hub-spacing-1))); // 图标侧减 4px
  }

  &--text {
    --trim: var(--hub-spacing-1); // 两侧各减 4px
  }

  &.is-danger {
    --accent: var(--hub-color-role-error);
  }

  &--filled {
    background: var(--accent);
    color: var(--hub-color-role-on-primary);

    &.is-danger { color: var(--hub-color-role-on-error); }
  }

  &--tonal {
    background: var(--hub-color-container-secondary);
    color: var(--hub-color-container-on-secondary);

    &.is-danger {
      background: var(--hub-color-container-error);
      color: var(--hub-color-container-on-error);
    }
  }

  &--elevated {
    background: var(--hub-color-surface-container-low);
    box-shadow: var(--hub-elevation-level-1);
    transition: box-shadow 120ms ease;

    &:enabled:hover { box-shadow: var(--hub-elevation-level-2); }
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

  &:disabled, &.is-danger:disabled {
    cursor: default;
    color: color-mix(in srgb, var(--hub-color-content-on-surface) 38%, transparent);
    box-shadow: none;
  }

  &--filled:disabled, &--tonal:disabled, &--elevated:disabled {
    background: color-mix(in srgb, var(--hub-color-content-on-surface) 12%, transparent);
  }

  &--outlined:disabled {
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--hub-color-content-on-surface) 12%, transparent);
  }
}
</style>
