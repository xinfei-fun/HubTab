<script setup>
  import LogoBar from './aside/LogoBar.vue';
  import RecentlyList from './aside/RecentlyList.vue';
  import MyGroupList from './aside/MyGroupList.vue';
  import UserBlock from './aside/UserBlock.vue';
  import SearchBox from './main/head/SearchBox.vue';
  import SyncStatus from './main/head/SyncStatus.vue';
 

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
      <UserBlock />
    </aside>
    <main class="main">
      <header class="header">
        <SearchBox />
        <SyncStatus />
      </header>
      <article>

      </article>
    </main>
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
      display: flex;
      flex-direction: column;
    }

    .main {
      flex: 1;
      min-width: 0;

      .header{
        width: 100%;
        padding-inline: 24px;
        padding-top: 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }
  }
</style>
