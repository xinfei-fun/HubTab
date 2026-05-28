<script setup>
defineOptions({
  name: 'Footer'
})
</script>

<template>
  <footer class="footer">
    <a href="https://hubtab.hubgpt.cc/privacy.html" target="_blank" rel="noopener">隐私政策</a>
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
  gap: 4px;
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
