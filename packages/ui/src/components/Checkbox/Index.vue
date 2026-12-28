<script setup lang="ts">
import { CheckboxRoot } from "reka-ui";
import type { HubComponentSize } from "../../types";

defineOptions({ name: "HubCheckbox" });

export type HubCheckboxSize = HubComponentSize;
export type HubCheckboxValue = boolean | "indeterminate";

export interface HubCheckboxProps {
  size?: HubCheckboxSize;
  label?: string;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
}

withDefaults(defineProps<HubCheckboxProps>(), {
  size: "md",
  value: "on",
});
const checked = defineModel<HubCheckboxValue>({ default: false });
</script>

<template>
  <CheckboxRoot
    v-model="checked"
    class="hub-checkbox"
    :class="[`hub-checkbox--${size}`, { 'is-standalone': !label && !$slots.default }]"
    :disabled="disabled"
    :name="checked === 'indeterminate' ? undefined : name"
    :value="value"
    :required="required"
  >
    <span class="checkbox-mark" aria-hidden="true">
      <svg v-if="checked" viewBox="0 0 20 20" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path :d="checked === 'indeterminate' ? 'M5 10h10' : 'M4.5 10l3.5 3.5 7.5-7.5'" />
      </svg>
    </span>
    <span v-if="label || $slots.default" class="checkbox-label"><slot>{{ label }}</slot></span>
  </CheckboxRoot>
</template>

<style scoped lang="scss">
.hub-checkbox {
  --box: var(--hub-icon-size-md);
  display: inline-flex;
  box-sizing: border-box;
  align-items: flex-start;
  vertical-align: middle;
  max-width: 100%;
  min-height: var(--row);
  padding: calc((var(--row) - var(--box)) / 2) 0;
  gap: var(--hub-spacing-2);
  border: 0;
  background: transparent;
  color: var(--hub-color-content-on-surface);
  font: var(--hub-type-body-medium-weight) var(--hub-type-body-medium-size) / var(--hub-type-body-medium-line-height) var(--hub-type-body-medium-font);
  text-align: start;
  cursor: pointer;
  user-select: none;

  @each $size in xxs, xs, sm, md, lg {
    &--#{$size} { --row: var(--hub-control-height-#{$size}); }
  }

  &--xxs, &--xs {
    --box: var(--hub-icon-size-sm);
    gap: var(--hub-spacing-1);
    font: var(--hub-type-body-small-weight) var(--hub-type-body-small-size) / var(--hub-type-body-small-line-height) var(--hub-type-body-small-font);
  }

  &.is-standalone {
    flex: none;
    width: var(--row);
    justify-content: center;
  }

  .checkbox-label { overflow-wrap: anywhere; }

  .checkbox-mark {
    position: relative;
    flex: none;
    width: var(--box);
    height: var(--box);
    border-radius: var(--hub-corner-extra-small);
    box-shadow: inset 0 0 0 2px var(--check-outline, var(--hub-color-outline));
    transition: box-shadow 120ms ease;

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--check-layer, var(--hub-color-role-primary));
      opacity: 0;
      transition: opacity 120ms ease;
    }

    svg {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      color: var(--hub-color-role-on-primary);
    }
  }

  &[data-state="checked"] .checkbox-mark,
  &[data-state="indeterminate"] .checkbox-mark {
    --check-layer: var(--hub-color-role-on-primary);
    background: var(--hub-color-role-primary);
    box-shadow: none;
  }

  &:enabled:is(:hover, :active) .checkbox-mark {
    --check-outline: var(--hub-color-role-primary);
    &::before { opacity: var(--hub-state-hover-opacity); }
  }

  &:enabled:active .checkbox-mark {
    transition-duration: 0s;
    &::before {
      opacity: var(--hub-state-pressed-opacity);
      transition-duration: 0s;
    }
  }

  &:focus-visible {
    outline: none;
    .checkbox-mark {
      outline: 2px solid var(--hub-color-role-primary);
      outline-offset: 2px;
    }
  }

  &:disabled { opacity: .38; cursor: not-allowed; }

  @media (prefers-reduced-motion: reduce) {
    .checkbox-mark, .checkbox-mark::before { transition: none; }
  }

  @media (forced-colors: active) {
    .checkbox-mark { outline: 1px solid ButtonText; }
    .checkbox-mark svg { color: ButtonText; }
    &:focus-visible .checkbox-mark { outline-color: Highlight; }
  }
}
</style>
