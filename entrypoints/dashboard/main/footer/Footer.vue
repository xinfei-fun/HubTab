<script setup lang="ts">
import { useI18n } from 'vue-i18n';

defineOptions({
  name: 'Footer'
})

const { t } = useI18n()
</script>

<template>
  <footer class="footer">
    <a href="https://hubtab.hubgpt.cc/help.html" target="_blank" rel="noopener">{{ t('footer.help') }}</a>
    <span class="footer-divider">|</span>
    <a href="https://hubtab.hubgpt.cc/privacy.html" target="_blank" rel="noopener">{{ t('footer.privacy') }}</a>
  </footer>
</template>

<style scoped lang="scss">
.footer {
  flex: none;
  height: 50px;
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  background: #f8f9fb;

  a {
    font-size: 12px;
    color: #a0aec0;
    text-decoration: none;

    &:hover {
      color: #718096;
    }
  }

  .footer-divider {
    color: #e2e8f0;
    font-size: 12px;
    user-select: none;
  }
}
</style>
