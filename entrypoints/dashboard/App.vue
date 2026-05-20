<script setup>
  import LogoBar from './aside/LogoBar.vue';
  import RecentlyList from './aside/RecentlyList.vue';
  import MyGroupList from './aside/MyGroupList.vue';
 

  defineOptions({
    name: 'App'

  })

</script>

<template>
  <div class="container">
    <aside class="aside">
      <LogoBar />
      <RecentlyList />
      <MyGroupList />
     
    </aside>
    <main class="main">内容区</main>
  </div>
</template>

<style scoped lang="scss">
  .container {
    width: 100%;
    display: flex;
    flex-direction: row;
    min-height: max(100vh, 600px);
    overflow: hidden;

    .aside {
      width: 256px;
      padding: 20px;
      flex: none;
      background-color: #f7f9fe;
      box-shadow: 2px 0 2px #F2F6FA;

     
    }

    .main {
      flex: 1;
      min-width: 0;
    }
  }
</style>
