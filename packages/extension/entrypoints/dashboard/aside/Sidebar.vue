<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChartNoAxesCombined, Clock, Star, Plus } from '@lucide/vue';
import { useTabGroups } from '@/composables/useTabGroups';
import { useCategories } from '@/composables/useCategories';
import { useTabs } from '@/composables/useTabs';
import { getCategoryDisplayName } from '@/composables/useI18n';
import { TooltipProvider } from 'reka-ui';
import ActionTooltip from '@/components/ActionTooltip.vue';
import LogoBar from './LogoBar.vue';

defineOptions({ name: 'Sidebar' })

// 折叠状态由外层 App 传入（折叠按钮在中间顶栏）
defineProps<{
  collapsed?: boolean
}>()

const { t } = useI18n()
const { activeNav, setNav, counts } = useTabGroups()

const { list: categories } = useCategories()
const { allTabs } = useTabs()

const tabCounts = computed(() => {
  const totals = new Map<string, number>()
  for (const { categoryId } of allTabs.value) {
    totals.set(categoryId, (totals.get(categoryId) ?? 0) + 1)
  }
  return totals
})

const workspaceItems = computed(() => categories.value.map(space => {
  const label = getCategoryDisplayName(space)
  return {
    id: space.id,
    label,
    initial: Array.from(label)[0] || '·',
    color: space.color,
    count: tabCounts.value.get(space.id) ?? 0,
  }
}))

const listRef = ref<HTMLElement | null>(null)

async function onWorkspaceClick(id: string) {
  setNav(id)
  await nextTick()
  // 选中项滚动到可见区域（仅滚动列表这一层）
  listRef.value
    ?.querySelector<HTMLElement>(`[data-ws-id="${id}"]`)
    ?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <!-- ============ 展开态（256）============ -->
  <div v-if="!collapsed" class="sidebar--expanded">
    <LogoBar />

    <!-- 快捷导航 -->
    <nav class="quick">
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-active': activeNav === 'overview' }"
        :aria-current="activeNav === 'overview' ? 'page' : undefined"
        @click="setNav('overview')"
      >
        <ChartNoAxesCombined class="nav-icon" :size="24" />
        <span class="nav-label">{{ t('nav.overview') }}</span>
      </button>

      <button
        type="button"
        class="nav-item"
        :class="{ 'is-active': activeNav === 'recent' }"
        :aria-current="activeNav === 'recent' ? 'page' : undefined"
        @click="setNav('recent')"
      >
        <Clock class="nav-icon" :size="24" />
        <span class="nav-label">{{ t('nav.recent') }}</span>
        <span class="nav-count">{{ counts.recent }}</span>
      </button>

      <button
        type="button"
        class="nav-item"
        :class="{ 'is-active': activeNav === 'favorites' }"
        :aria-current="activeNav === 'favorites' ? 'page' : undefined"
        @click="setNav('favorites')"
      >
        <Star class="nav-icon" :size="24" />
        <span class="nav-label">{{ t('nav.favorites') }}</span>
        <span class="nav-count">{{ counts.favorites }}</span>
      </button>
    </nav>

    <!-- 工作空间：标题固定，仅列表滚动 -->
    <section class="workspace">
      <div class="section-title">
        <span class="section-title__text">{{ t('category.mySpaces') }}</span>
        <TooltipProvider>
          <ActionTooltip :label="t('category.addSpace')">
            <button type="button" class="add-space">
              <Plus :size="20" />
            </button>
          </ActionTooltip>
        </TooltipProvider>
      </div>
      <div ref="listRef" class="list">
        <button
          v-for="item in workspaceItems"
          :key="item.id"
          type="button"
          class="ws-item"
          :class="{ 'is-active': activeNav === item.id }"
          :data-ws-id="item.id"
          :aria-current="activeNav === item.id ? 'page' : undefined"
          @click="onWorkspaceClick(item.id)"
        >
          <span class="ws-badge" :class="item.color">{{ item.initial }}</span>
          <span class="ws-label">{{ item.label }}</span>
          <span class="ws-count">{{ item.count }}</span>
        </button>
      </div>
    </section>

    <!-- 底部：分割线 + 待接入 -->
    <footer class="footer">
      <div class="divider"></div>
      <div class="footer-body">
        <div class="ph">底部（回收站 / 设置 / 登录）</div>
      </div>
    </footer>
  </div>

  <!-- ============ 折叠态（64，待实现）============ -->
  <div v-else class="sidebar--collapsed">
    <LogoBar collapsed />
  </div>
</template>

<style scoped lang="scss">
.sidebar--expanded {
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 0 var(--hub-spacing-4) var(--hub-spacing-3); // 左右 16 · 底 12 · 顶 0
  background: var(--hub-color-surface-container-low);
  color: var(--hub-color-content-on-surface);
  overflow: hidden;

  // 占位块（元素逐个接入后替换掉）
  .ph {
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px dashed color-mix(in srgb, var(--hub-color-outline-variant) 85%, transparent);
    border-radius: var(--hub-corner-small);
    color: var(--hub-color-content-on-surface-variant);
    font-size: var(--hub-type-body-small-size);
  }

  // 快捷导航：品牌下方 12，行高 40 / 间距 4
  .quick {
    flex: none;
    margin-top: var(--hub-spacing-3);
    display: flex;
    flex-direction: column;
    gap: var(--hub-spacing-1);

    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--hub-spacing-3); // 12
      width: 100%;
      height: 40px;
      padding: 0 var(--hub-spacing-2) 0 var(--hub-spacing-1); // 右 8 · 左 4
      border-radius: var(--hub-corner-medium); // 12
      color: var(--hub-color-content-on-surface);
      text-align: left;
      transition:
        background-color 120ms cubic-bezier(0.2, 0, 0, 1),
        color 120ms cubic-bezier(0.2, 0, 0, 1);

      &:hover {
        // state layer：语义色按 state-hover-opacity（8%）叠一层
        background: color-mix(
          in srgb,
          var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
          transparent
        );
      }

      &.is-active {
        background: var(--hub-color-container-primary);
        color: var(--hub-color-container-on-primary);
      }

      &:focus-visible {
        outline: 2px solid var(--hub-color-role-primary);
        outline-offset: 2px;
      }

      .nav-icon {
        flex: none;
      }

      .nav-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 14px;
      }

      .nav-count {
        flex: none;
        font-size: 12px;
        color: var(--hub-color-content-on-surface-variant);
        font-variant-numeric: tabular-nums;
      }
    }
  }

  // 工作空间：标题行上下各扩展 4px，保持文字和列表位置不变；列表撑满并独立滚动
  .workspace {
    flex: 1;
    min-height: 0;
    margin-top: var(--hub-spacing-3); // 12px
    display: flex;
    flex-direction: column;

    .section-title {
      flex: none;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .section-title__text {
        line-height: 20px;
        font-size: var(--hub-type-body-small-size);
        font-weight: 500;
        color: var(--hub-color-content-on-surface-variant);
      }

      .add-space {
        flex: none;
        width: 28px;
        height: 28px;
        padding: 0;
        display: grid;
        place-items: center;
        cursor: pointer;
        border-radius: var(--hub-corner-small); // 8px
        color: var(--hub-color-content-on-surface-variant);
        background: transparent;
        transition:
          background-color 120ms cubic-bezier(0.2, 0, 0, 1),
          color 120ms cubic-bezier(0.2, 0, 0, 1);

        &:hover {
          background: color-mix(
            in srgb,
            var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
            transparent
          );
          color: var(--hub-color-content-on-surface);
        }

        &:active {
          background: color-mix(
            in srgb,
            var(--hub-color-content-on-surface) var(--hub-state-pressed-opacity),
            transparent
          );
          color: var(--hub-color-content-on-surface);
          transition-duration: 0s; // 按下立即反馈，松开 120ms 回弹
        }

        &:focus-visible {
          background: color-mix(
            in srgb,
            var(--hub-color-content-on-surface) var(--hub-state-focus-opacity),
            transparent
          );
          color: var(--hub-color-content-on-surface);
          outline: 2px solid var(--hub-color-role-primary);
          outline-offset: 2px;
        }
      }
    }

    .list {
      flex: 1;
      min-height: 0;
      margin-top: var(--hub-spacing-1); // 4px
      display: flex;
      flex-direction: column;
      gap: var(--hub-spacing-1);
      overflow-y: auto;

      .ws-item {
        display: flex;
        align-items: center;
        gap: var(--hub-spacing-3); // 12
        width: 100%;
        flex: none; // 不被 flex 压缩，保持 40 高，超出交给 .list 滚动
        height: 40px;
        padding: 0 var(--hub-spacing-2) 0 var(--hub-spacing-1); // 右 8 · 左 4
        border-radius: var(--hub-corner-medium); // 12
        color: var(--hub-color-content-on-surface);
        text-align: left;
        transition:
          background-color 120ms cubic-bezier(0.2, 0, 0, 1),
          color 120ms cubic-bezier(0.2, 0, 0, 1);

        &:hover {
          background: color-mix(
            in srgb,
            var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
            transparent
          );
        }

        &.is-active {
          background: var(--hub-color-container-primary);
          color: var(--hub-color-container-on-primary);
        }

        &:focus-visible {
          outline: 2px solid var(--hub-color-role-primary);
          outline-offset: 2px;
        }

        .ws-badge {
          flex: none;
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          border-radius: var(--hub-corner-small); // 8
          font-size: 12px;
          font-weight: 600;
          color: #242937;
          background: #e2e2e9; // color7 及未知颜色

          &.color1 { background: #b0c6ff; }
          &.color2 { background: #ffdae6; }
          &.color3 { background: #c3f3e1; }
          &.color4 { background: #fdeadb; }
          &.color5 { background: #e3e1ff; }
          &.color6 { background: #d6eeff; }
        }

        .ws-label {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 14px;
        }

        .ws-count {
          flex: none;
          font-size: 12px;
          color: var(--hub-color-content-on-surface-variant);
          font-variant-numeric: tabular-nums;
        }
      }
    }
  }

  // 底部：分割线 + 底部区（固定）
  .footer {
    flex: none;
    padding-top: var(--hub-spacing-3);

    .divider {
      height: 1px;
      background: var(--hub-color-outline-variant);
    }

    .footer-body {
      margin-top: var(--hub-spacing-3);

      .ph {
        height: 128px; // 3 行占位
      }
    }
  }
}

.sidebar--collapsed {
  width: 100%;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 0;
  background: var(--hub-color-surface-container-low);
  color: var(--hub-color-content-on-surface);
  overflow: hidden;
}
</style>
