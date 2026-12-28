<script setup lang="ts">
import { computed, ref, useAttrs, useId } from "vue";
import type { HubComponentSize } from "../../types";

defineOptions({ name: "HubTextField", inheritAttrs: false });

export type HubTextFieldSize = HubComponentSize;
export interface HubTextFieldProps {
  id?: string;
  size?: HubTextFieldSize;
  label?: string;
  placeholder?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  maxlength?: number;
  showCount?: boolean;
}

const props = withDefaults(defineProps<HubTextFieldProps>(), {
  size: "md",
  clearLabel: "清除内容",
});
const model = defineModel<string>({ default: "" });
const input = ref<HTMLInputElement>();
const uid = useId();
const inputId = computed(() => props.id ?? uid);
const message = computed(() => props.error || props.description);
const attrs = useAttrs();

// class 和 style 控制整个字段，其余原生属性和事件交给 input。
function inputAttrs() {
  const { class: _, style: __, ...native } = attrs;
  if (props.error) native["aria-invalid"] = "true";
  if (message.value) {
    native["aria-describedby"] = [native["aria-describedby"], inputId.value + "-hint"].filter(Boolean).join(" ");
  }
  return native;
}

function focus(options?: FocusOptions) {
  input.value?.focus(options);
}

function clear() {
  model.value = "";
  focus();
}

defineExpose({ focus, blur: () => input.value?.blur(), select: () => input.value?.select() });
</script>

<template>
  <div
    class="hub-text-field"
    :class="[$attrs.class, `hub-text-field--${size}`, { 'is-error': error, 'is-disabled': disabled }]"
    :style="$attrs.style"
  >
    <label v-if="label || $slots.label" :for="inputId" class="field-label">
      <slot name="label">{{ label }}</slot>
    </label>
    <div class="field-control" @click.self="focus()">
      <span v-if="$slots.leading" class="field-addon"><slot name="leading" /></span>
      <input
        :id="inputId"
        ref="input"
        v-model="model"
        v-bind="inputAttrs()"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :maxlength="maxlength"
      />
      <button
        v-if="clearable && model && !readonly && !disabled"
        type="button"
        class="field-clear"
        :aria-label="clearLabel"
        @mousedown.prevent
        @click="clear"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M6 6L18 18M18 6L6 18" />
        </svg>
      </button>
      <span v-if="$slots.trailing" class="field-addon"><slot name="trailing" /></span>
    </div>
    <div v-if="message || showCount" class="field-support">
      <span v-if="message" :id="inputId + '-hint'" aria-live="polite">{{ message }}</span>
      <span v-if="showCount" class="field-count">{{ model.length }}<template v-if="maxlength != null"> / {{ maxlength }}</template></span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.hub-text-field {
  --glyph: var(--hub-icon-size-md);
  --inset: var(--hub-spacing-3);
  --gap: var(--hub-spacing-2);
  --radius: var(--hub-corner-small);
  width: 100%;
  min-width: 0;
  color: var(--hub-color-content-on-surface);

  @each $size in xxs, xs, sm, md, lg {
    &--#{$size} { --height: var(--hub-control-height-#{$size}); }
  }

  &--xxs { --radius: var(--hub-corner-extra-small); }
  &--xxs, &--xs {
    --glyph: var(--hub-icon-size-sm);
    --inset: var(--hub-spacing-2);
    --gap: var(--hub-spacing-1);
  }

  .field-label {
    display: block;
    margin-bottom: var(--hub-spacing-2);
    font: var(--hub-type-label-large-weight) var(--hub-type-label-large-size) / var(--hub-type-label-large-line-height) var(--hub-type-label-large-font);
  }

  .field-control {
    --stroke: var(--hub-color-outline-variant);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--gap);
    height: var(--height);
    padding-inline: var(--inset);
    background: var(--hub-color-surface-container-lowest);
    border-radius: var(--radius);
    box-shadow: inset 0 0 0 var(--stroke-width, 1px) var(--stroke);
    font: var(--hub-type-body-medium-weight) var(--hub-type-body-medium-size) / var(--hub-type-body-medium-line-height) var(--hub-type-body-medium-font);
    cursor: text;

    &:hover { --stroke: var(--hub-color-outline); }
    &:focus-within {
      --stroke: var(--hub-color-role-primary);
      --stroke-width: 2px;
    }
  }

  &--xxs .field-control, &--xs .field-control, .field-support {
    font: var(--hub-type-body-small-weight) var(--hub-type-body-small-size) / var(--hub-type-body-small-line-height) var(--hub-type-body-small-font);
  }

  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    font: inherit;
    color: inherit;
    caret-color: var(--hub-color-role-primary);

    &::placeholder { color: var(--hub-color-content-on-surface-variant); opacity: 1; }
  }

  .field-addon, .field-clear {
    display: inline-flex;
    align-items: center;
    flex: none;
    color: var(--hub-color-content-on-surface-variant);

    > :deep(svg) { width: var(--glyph); height: var(--glyph); }
  }

  .field-clear {
    justify-content: center;
    width: var(--hub-control-height-xxs);
    height: var(--hub-control-height-xxs);
    padding: 0;
    border: 0;
    border-radius: var(--hub-corner-full);
    background: transparent;
    cursor: pointer;

    &:hover { background: color-mix(in srgb, currentColor var(--hub-state-hover-opacity), transparent); }
    &:focus-visible { outline: 2px solid var(--hub-color-role-primary); }
  }

  .field-support {
    display: flex;
    gap: var(--hub-spacing-2);
    margin-top: var(--hub-spacing-1);
    color: var(--hub-color-content-on-surface-variant);
    overflow-wrap: anywhere;
  }
  .field-count { margin-inline-start: auto; white-space: nowrap; }

  &.is-error {
    .field-control { --stroke: var(--hub-color-role-error); }
    .field-support { color: var(--hub-color-role-error); }
  }
  &.is-disabled .field-control {
    --stroke: var(--hub-color-outline-variant);
    opacity: .38;
    cursor: not-allowed;
    input { cursor: inherit; }
  }

  @media (forced-colors: active) {
    .field-control { outline: 1px solid CanvasText; }
    .field-control:focus-within { outline: 2px solid Highlight; }
  }
}
</style>
