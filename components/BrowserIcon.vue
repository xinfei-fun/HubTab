<script setup lang="ts">
import { Globe } from '@lucide/vue'
import type { BrowserName } from '@/composables/useBrowser'
import chromeSvg from '@/assets/chrome.svg'
import edgeSvg from '@/assets/Edge.svg'
import firefoxSvg from '@/assets/firefox.svg'

defineOptions({ name: 'BrowserIcon' })

defineProps<{ browser: BrowserName | string | null }>()
</script>

<template>
  <img v-if="browser === 'chrome'" :src="chromeSvg" class="browser-icon" />
  <img v-else-if="browser === 'edge'" :src="edgeSvg" class="browser-icon" />
  <img v-else-if="browser === 'firefox'" :src="firefoxSvg" class="browser-icon" />
  <Globe v-else :size="14" class="browser-icon fallback" />
</template>

<style lang="scss" scoped>
.browser-icon {
  width: 14px;
  height: 14px;
  display: block;
  flex: none;
}

.fallback {
  color: #a0aec0;
}
</style>
