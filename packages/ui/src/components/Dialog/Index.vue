<script setup lang="ts">
import { h } from "vue";
import {
  DialogContent, DialogDescription, DialogOverlay, DialogPortal,
  DialogRoot, DialogTitle, DialogTrigger,
} from "reka-ui";
import { HubIconButton } from "../IconButton";

defineOptions({ name: "HubDialog" });

export interface HubDialogProps {
  title: string;
  description?: string;
  width?: number;
  showClose?: boolean;
  closeLabel?: string;
  closeOnEscape?: boolean;
  closeOnOverlayClick?: boolean;
}

withDefaults(defineProps<HubDialogProps>(), {
  width: 400,
  showClose: true,
  closeLabel: "关闭",
  closeOnEscape: true,
  closeOnOverlayClick: true,
});
const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{
  openAutoFocus: [event: Event];
  closeAutoFocus: [event: Event];
}>();

const CloseIcon = () => h("svg", {
  viewBox: "0 0 24 24", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round",
}, [h("path", { d: "M6 6L18 18M18 6L6 18" })]);
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="hub-dialog-overlay" />
      <DialogContent
        class="hub-dialog"
        :style="{ width: width + 'px' }"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
        @escape-key-down="!closeOnEscape && $event.preventDefault()"
        @pointer-down-outside="!closeOnOverlayClick && $event.preventDefault()"
        @open-auto-focus="emit('openAutoFocus', $event)"
        @close-auto-focus="emit('closeAutoFocus', $event)"
      >
        <div class="hub-dialog__header">
          <DialogTitle class="hub-dialog__title">
            <slot name="title">{{ title }}</slot>
          </DialogTitle>
          <HubIconButton
            v-if="showClose"
            :icon="CloseIcon"
            :label="closeLabel"
            :tooltip="false"
            size="xs"
            @click="open = false"
          />
        </div>
        <div v-if="description || $slots.default" class="hub-dialog__body">
          <DialogDescription v-if="description" class="hub-dialog__description">
            {{ description }}
          </DialogDescription>
          <slot />
        </div>
        <div v-if="$slots.footer" class="hub-dialog__footer">
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style lang="scss">
.hub-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: color-mix(in srgb, var(--hub-color-scrim) 32%, transparent);
}

.hub-dialog {
  position: fixed;
  z-index: 9001;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  --available-width: calc(100% - 2 * var(--hub-spacing-6));
  min-width: min(280px, var(--available-width));
  max-width: min(560px, var(--available-width));
  max-height: calc(100dvh - 2 * var(--hub-spacing-6));
  display: flex;
  flex-direction: column;
  gap: var(--hub-spacing-4);
  padding: var(--hub-spacing-6);
  border-radius: var(--hub-corner-large);
  background: var(--hub-color-surface-container-high);
  color: var(--hub-color-content-on-surface);
  box-shadow: var(--hub-elevation-level-3);
  overflow-wrap: anywhere;

  &__header, &__footer {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--hub-spacing-2);
  }

  &__title {
    flex: 1;
    margin: 0;
    font-size: var(--hub-type-title-large-size);
    font-weight: var(--hub-type-title-large-weight);
    line-height: var(--hub-type-title-large-line-height);
  }

  &__body {
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  &__description {
    margin: 0;
    color: var(--hub-color-content-on-surface-variant);
    font-size: var(--hub-type-body-medium-size);
    line-height: var(--hub-type-body-medium-line-height);

    &:not(:last-child) { margin-bottom: var(--hub-spacing-4); }
  }

  &__footer {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
}
</style>
