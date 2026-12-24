<template>
    <button v-bind="$attrs" class="hub-button" :class="buttonClasses" :type="type" :disabled="disabled">
        <span class="hub-button__content">
            <slot />
        </span>
    </button>
</template>

<script setup lang="ts">
    import { computed } from "vue";
    import type {
        HubComponentSize,
        HubComponentTone,
        HubComponentVariant,
    } from "../../types";

    defineOptions({
        name: "HubButton",
        inheritAttrs: false,
    });

    export type HubButtonType = "button" | "submit" | "reset";

    export interface HubButtonProps {
        size?: HubComponentSize;
        tone?: HubComponentTone;
        variant?: HubComponentVariant;
        type?: HubButtonType;
        disabled?: boolean;
    }

    const props = withDefaults(defineProps<HubButtonProps>(), {
        size: "md",
        tone: "neutral",
        variant: "solid",
        type: "button",
        disabled: false,
    });

    const buttonClasses = computed(() => [
        `hub-button--${props.size}`,
        `hub-button--${props.tone}`,
        `hub-button--${props.variant}`,
    ]);
</script>

<style lang="scss" scoped>
    @use "@hubtab/design/utils/helper" as hub;

    .hub-button {
        position: relative;
        isolation: isolate;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: max-content;
        border: 1px solid transparent;
        border-radius: hub.corner(full);
        font: inherit;
        line-height: 1;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        overflow: hidden;
        transition:
            background-color 160ms ease,
            border-color 160ms ease,
            color 160ms ease,
            box-shadow 160ms ease,
            transform 120ms ease;

        @include hub.type-style(label-large);

        &::before {
            content: "";
            position: absolute;
            inset: 0;
            z-index: -1;
            background: currentcolor;
            opacity: 0;
            transition: opacity 160ms ease;
        }

        &:where(:hover:not(:disabled))::before {
            opacity: hub.state-opacity(hover);
        }

        &:where(:active:not(:disabled)) {
            transform: translateY(1px);
        }

        &:where(:active:not(:disabled))::before {
            opacity: hub.state-opacity(pressed);
        }

        &:focus-visible {
            @include hub.focus-ring();
        }

        &:disabled {
            cursor: not-allowed;
            opacity: 0.48;
        }
    }

    .hub-button__content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: hub.spacing(2);
        min-inline-size: 0;
    }

    .hub-button--sm {
        min-block-size: 32px;
        padding-inline: hub.spacing(3);
    }

    .hub-button--md {
        min-block-size: 40px;
        padding-inline: hub.spacing(4);
    }

    .hub-button--lg {
        min-block-size: 48px;
        padding-inline: hub.spacing(5);
    }

    .hub-button--primary.hub-button--solid {
        background: hub.color(role-primary);
        color: hub.color(role-on-primary);
    }

    .hub-button--secondary.hub-button--solid {
        background: hub.color(role-secondary);
        color: hub.color(role-on-secondary);
    }

    .hub-button--neutral.hub-button--solid {
        background: hub.color(surface-container-high);
        color: hub.color(content-on-surface);
        border-color: hub.color(outline-variant);
    }

    .hub-button--danger.hub-button--solid {
        background: hub.color(role-error);
        color: hub.color(role-on-error);
    }

    .hub-button--primary.hub-button--soft {
        background: hub.color(container-primary);
        color: hub.color(container-on-primary);
    }

    .hub-button--secondary.hub-button--soft {
        background: hub.color(container-secondary);
        color: hub.color(container-on-secondary);
    }

    .hub-button--neutral.hub-button--soft {
        background: hub.color(surface-container);
        color: hub.color(content-on-surface);
    }

    .hub-button--danger.hub-button--soft {
        background: hub.color(container-error);
        color: hub.color(container-on-error);
    }

    .hub-button--outline {
        background: transparent;
        border-color: hub.color(outline-variant);
    }

    .hub-button--primary.hub-button--outline,
    .hub-button--primary.hub-button--ghost {
        color: hub.color(role-primary);
    }

    .hub-button--secondary.hub-button--outline,
    .hub-button--secondary.hub-button--ghost {
        color: hub.color(role-secondary);
    }

    .hub-button--neutral.hub-button--outline,
    .hub-button--neutral.hub-button--ghost {
        color: hub.color(content-on-surface);
    }

    .hub-button--danger.hub-button--outline,
    .hub-button--danger.hub-button--ghost {
        color: hub.color(role-error);
    }

    .hub-button--ghost {
        background: transparent;
        border-color: transparent;
    }
</style>
