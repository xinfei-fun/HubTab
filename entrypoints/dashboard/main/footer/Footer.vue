<script setup>
defineOptions({
  name: 'Footer'
})
</script>

<template>
  <footer class="footer">
    <span class="footer-divider">&middot;</span>
    <a href="#">&#24110;&#21161;&#20013;&#24515;</a>
    <span class="footer-divider">&middot;</span>
    <a href="#">&#38544;&#31169;&#25919;&#31574;</a>
    <span class="footer-divider">&middot;</span>
    <a href="#">&#20351;&#29992;&#26465;&#27454;</a>
    <span class="footer-divider">&middot;</span>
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
