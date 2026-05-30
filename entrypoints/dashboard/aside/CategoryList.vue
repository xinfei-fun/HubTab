<template>
    <div class="categoryList">
    <header class="head">
      <span class="title">{{ t('category.myCategories') }}</span>
      <SquarePlus class="addBtn" :size="16" stroke-width="2" />
    </header>
    <section class="list">
      <div class="item" :class="{ item_act: active === 'all' }" @click="$emit('navClick', 'all')">
        <Layers class="icon" :size="20" stroke-width="1.5" />
        <span class="txt">{{ t('category.all') }}</span>
        <span class="num">{{ allTabs.length }}</span>
      </div>
      <div
        v-for="cat in categories"
        :key="cat.id"
        class="item"
        :class="{ item_act: active === cat.id }"
        @click="$emit('navClick', cat.id)"
      >
        <component :is="CATEGORY_ICONS[cat.icon] || CATEGORY_ICONS.all" class="icon" :size="20" stroke-width="1.5" />
        <span class="txt">{{ getCategoryDisplayName(cat.id, cat.name) }}</span>
        <span class="num">{{ tabCounts[cat.id] || 0 }}</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Layers, SquarePlus } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import { useCategories, CATEGORY_ICONS } from '@/composables/useCategories';
import { useTabs } from '@/composables/useTabs';
import { getCategoryDisplayName } from '@/composables/useI18n';

defineOptions({ name: 'CategoryList' })

defineProps<{
  active: string
}>()

defineEmits<{
  navClick: [nav: string]
}>()

const { t } = useI18n()
const { list: categories } = useCategories()
const { allTabs } = useTabs()

const tabCounts = computed(() => {
  const counts: Record<string, number> = {}
  for (const t of allTabs.value) {
    counts[t.categoryId] = (counts[t.categoryId] || 0) + 1
  }
  return counts
})
</script>

<style lang="scss" scoped>
  .categoryList {
    margin-top: 12px;
  }

  .head {
    padding-inline: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 40px;
    color: #6B7689;

    .title {
      font-size: 12px;
      font-weight: bold;
    }

    .addBtn {
      flex: none;
      color: #A0A8B8;
      cursor: pointer;

      &:hover {
        color: #1372FD;
      }
    }
  }

  .list {
    margin-top: 4px;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-inline: 16px;
      padding-block: 10px;
      cursor: pointer;
      user-select: none;
      color: #6B7689;
      border-radius: 8px;

      &:hover {
        background-color: rgba(232, 239, 253, 0.5);
      }

      .icon {
        flex: none;
        color: #A0A8B8;
      }

      .txt {
        flex: 1;
        min-width: 0;
        font-size: 14px;
      }

      .num {
        flex: none;
        margin-left: auto;
      }
    }

    .item_act {
      color: #1372FD;
      background-color: #E8EFFD;

      .icon {
        color: #1372FD;
      }

      &:hover {
        background-color: #E8EFFD;
      }
    }
  }
</style>
