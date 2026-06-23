<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Globe } from '@lucide/vue'

defineOptions({ name: 'SmartImage' })

const props = withDefaults(defineProps<{
  src: string
  domain?: string
  alt?: string
  width?: number
  height?: number
}>(), {
  alt: '',
  domain: '',
})

type ImageStatus = 'loading' | 'loaded' | 'error'

const currentSrc = ref(props.src)
const triedFallback = ref(false)
const status = ref<ImageStatus>(props.src ? 'loading' : 'error')

function onLoad() {
  status.value = 'loaded'
}

function onError() {
  if (props.domain && !triedFallback.value && !currentSrc.value.includes('google.com/s2/favicons')) {
    triedFallback.value = true
    currentSrc.value = `https://www.google.com/s2/favicons?domain=${props.domain}&sz=32`
    status.value = 'loading'
  } else {
    status.value = 'error'
  }
}

watch(() => props.src, (newSrc) => {
  currentSrc.value = newSrc
  triedFallback.value = false
  status.value = newSrc ? 'loading' : 'error'
})

const containerStyle = computed(() => ({
  width: props.width ? `${props.width}px` : undefined,
  height: props.height ? `${props.height}px` : undefined,
}))

const errorIconSize = computed(() => props.width ?? props.height ?? 16)
</script>

<template>
  <span class="smart-image" :style="containerStyle">
    <img
      v-show="status === 'loaded'"
      :src="currentSrc"
      :alt="alt"
      :width="width"
      :height="height"
      class="image"
      @load="onLoad"
      @error="onError"
    />
    <span v-if="status === 'loading'" class="skeleton" />
    <Globe v-if="status === 'error'" :size="errorIconSize" class="error-icon" />
  </span>
</template>

<style lang="scss" scoped>
.smart-image {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.image {
  display: block;
  border-radius: 2px;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.skeleton {
  width: 100%;
  height: 100%;
  background: #E2E8F0;
  border-radius: 2px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.error-icon {
  color: #A0A8B8;
}
</style>
