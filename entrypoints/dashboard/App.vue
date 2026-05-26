<script setup>
  import LogoBar from './aside/LogoBar.vue';
  import RecentlyList from './aside/RecentlyList.vue';
  import MyGroupList from './aside/MyGroupList.vue';
  import UserBlock from './aside/UserBlock.vue';
  import SearchBox from './main/head/SearchBox.vue';
  import SyncStatus from './main/head/SyncStatus.vue';
  import TabList from './main/content/TabList.vue';
  import DetailPanel from './main/content/DetailPanel.vue';
  import Footer from './main/footer/Footer.vue';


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
      <article class="article">
        <TabList class="left" />
        <DetailPanel class="right" />
      </article>
      <Footer />
    </main>
  </div>
</template>

<style scoped lang="scss">
  .container {
    width: 100%;
    display: flex;
    flex-direction: row;
    height: max(100vh, 600px);
    overflow: hidden;

    .aside {
      width: 256px;
      padding-inline: 16px;
      padding-block: 0 4px;
      flex: none;
      background-color: #f7f9fe;
      box-shadow: 2px 0 2px #F2F6FA;
      display: flex;
      flex-direction: column;
    }

    .main {
      flex: 1;
      min-width: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      background: #f8f9fb;

      &::-webkit-scrollbar {
        width: 10px;
      }

      &::-webkit-scrollbar-track {
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        background: rgba(15, 23, 42, 0.18);
        background-clip: content-box;
        border: 3px solid transparent;
        border-radius: 999px;
      }

      &::-webkit-scrollbar-thumb:hover {
        background-color: rgba(15, 23, 42, 0.32);
      }

      scrollbar-width: thin;
      scrollbar-color: rgba(15, 23, 42, 0.24) transparent;

      .header {
        flex: none;
        position: sticky;
        top: 0;
        z-index: 10;
        height: 64px;
        padding: 12px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: rgba(248, 249, 251, 0.88);
        backdrop-filter: blur(8px);

      }

      article {
        flex: 1;
        padding-top: 24px;
        padding-inline: 24px;
        // padding-bottom: 8px;
        display: flex;
        gap: 16px;

        .left {
          flex: 1;
          min-width: 0;
        }

        .right {
          width: 320px;
          position: sticky;
          top: 88px;
          height: calc(100vh - 138px);
          flex: none;
          align-self: flex-start;
        }
      }

    }
  }
</style>
