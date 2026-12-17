<template>
  <div class="categoryList">
    <header class="head">
      <span class="title">{{ t('category.mySpaces') }}</span>
    </header>

    <section class="list">
      <div
        v-for="item in items"
        :key="item.id"
        class="item"
        :class="{ item_act: active === item.id }"
        @click="$emit('navClick', item.id)"
      >
        <span class="badge" :class="item.color">{{ item.initial }}</span>
        <span class="txt">{{ item.label }}</span>
        <span class="num">{{ item.count }}</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCategories } from '@/composables/useCategories'
import { useTabs } from '@/composables/useTabs'
import { getCategoryDisplayName } from '@/composables/useI18n'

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
  for (const tab of allTabs.value) {
    counts[tab.categoryId] = (counts[tab.categoryId] || 0) + 1
  }
  return counts
})

function firstChar(name: string): string {
  const chars = Array.from(name.trim())
  return chars.length > 0 ? chars[0] : '·'
}

const items = computed(() =>
  categories.value.map((cat) => {
    const label = getCategoryDisplayName(cat)
    return {
      id: cat.id,
      label,
      initial: firstChar(label),
      color: cat.color,
      count: tabCounts.value[cat.id] || 0,
    }
  })
)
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
    color: #6b7689;

    .title {
      font-size: 12px;
      font-weight: bold;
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
      color: #6b7689;
      border-radius: 8px;

      &:hover {
        background-color: rgba(232, 239, 253, 0.5);
      }

      .badge {
        flex: none;
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        border-radius: var(--hub-corner-full);
        font-size: 12px;
        font-weight: 600;
        color: var(--hub-color-content-on-surface);

        &.color1 {
          background-color: #b0c6ff;
        }

        &.color2 {
          background-color: #ffdae6;
        }

        &.color3 {
          background-color: #c3f3e1;
        }

        &.color4 {
          background-color: #fdeadb;
        }

        &.color5 {
          background-color: #e3e1ff;
        }

        &.color6 {
          background-color: #d6eeff;
        }

        &.color7 {
          background-color: #e2e2e9;
        }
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
      color: #1372fd;
      background-color: #e8effd;

      &:hover {
        background-color: #e8effd;
      }
    }
  }
</style>
