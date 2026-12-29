<script setup lang="ts">
import { computed, nextTick, ref, watchPostEffect } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChartNoAxesCombined, CircleUserRound, Clock, Pencil, Settings, Star, Trash2 } from '@lucide/vue';
import { HubIconButton } from '@hubtab/ui';
import { useTabGroups } from '@/composables/useTabGroups';
import { spaceInitial, useCategories } from '@/composables/useCategories';
import { useTabs } from '@/composables/useTabs';
import { getCategoryDisplayName } from '@/composables/useI18n';
import { getWorkspaceColor } from '@/constants/categories';
import WorkspaceDialog from './components/WorkspaceDialog.vue';
import WorkspaceMenu from './components/WorkspaceMenu.vue';
import DeleteWorkspaceDialog from './components/DeleteWorkspaceDialog.vue';
import LogoBar from './components/LogoBar.vue';

defineOptions({ name: 'Sidebar' })

// 折叠状态由外层 App 传入（折叠按钮在中间顶栏）
defineProps<{
  collapsed?: boolean
}>()

const { t } = useI18n()
const { activeNav, setNav, counts } = useTabGroups()

const { list: categories, defaultCategoryId } = useCategories()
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
    space,
    id: space.id,
    label,
    initial: spaceInitial(label),
    color: getWorkspaceColor(space.color),
    count: tabCounts.value.get(space.id) ?? 0,
  }
}))

const listRef = ref<HTMLElement | null>(null)
const dialog = ref<InstanceType<typeof WorkspaceDialog>>()
const deletion = ref<InstanceType<typeof DeleteWorkspaceDialog>>()
const pendingSpace = ref('')

// Dexie 的列表更新可能晚于创建事务完成，等新行渲染后再选中。
watchPostEffect(() => {
  const id = pendingSpace.value
  if (!id || !workspaceItems.value.some(item => item.id === id)) return
  pendingSpace.value = ''
  onWorkspaceClick(id)
})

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
        <WorkspaceDialog ref="dialog" @created="pendingSpace = $event" />
        <DeleteWorkspaceDialog ref="deletion" @deleted="activeNav === $event && setNav(defaultCategoryId || 'overview')" />
      </div>
      <div ref="listRef" class="list">
        <WorkspaceMenu
          v-for="item in workspaceItems"
          :key="item.id"
          :space="item.space"
          @edit="dialog?.edit(item.space, $event)"
          @remove="deletion?.show(item.space, $event)"
        >
          <div
            class="ws-item"
            :class="{ 'is-active': activeNav === item.id }"
            :data-ws-id="item.id"
          >
            <button
              type="button"
              class="ws-nav"
              :aria-current="activeNav === item.id ? 'page' : undefined"
              @click="onWorkspaceClick(item.id)"
            >
              <span class="ws-badge" :style="{ backgroundColor: item.color }">{{ item.initial }}</span>
              <span class="ws-label">{{ item.label }}</span>
              <span v-if="item.id === defaultCategoryId" class="ws-default">{{ t('category.default') }}</span>
              <span class="ws-count">{{ item.count }}</span>
            </button>
            <HubIconButton
              class="ws-edit"
              :icon="Pencil"
              size="xxs"
              :label="t('category.editSpace')"
              :aria-label="t('category.editNamed', { name: item.label })"
              aria-haspopup="dialog"
              @click="dialog?.edit(item.space, $event.currentTarget as HTMLElement)"
            />
          </div>
        </WorkspaceMenu>
      </div>
    </section>

    <!-- 底部：固定展示，暂不接入操作 -->
    <footer class="footer">
      <div class="divider"></div>
      <div class="footer-body">
        <button type="button" class="nav-item" aria-disabled="true">
          <Trash2 class="nav-icon" :size="24" aria-hidden="true" />
          <span class="nav-label">{{ t('nav.trash') }}</span>
        </button>
        <button type="button" class="nav-item" aria-disabled="true">
          <Settings class="nav-icon" :size="24" aria-hidden="true" />
          <span class="nav-label">{{ t('user.settings') }}</span>
        </button>
        <button type="button" class="nav-item" aria-disabled="true">
          <CircleUserRound class="nav-icon" :size="24" aria-hidden="true" />
          <span class="nav-label">{{ t('user.login') }}</span>
        </button>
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

  // 快捷导航和底部入口共用图标列、文字列与行距
  .quick, .footer-body {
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

      cursor: pointer;

      &:hover {
        // state layer：语义色按 state-hover-opacity（8%）叠一层
        background: color-mix(
          in srgb,
          var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
          transparent
        );
      }

      &:active {
        background: color-mix(
          in srgb,
          var(--hub-color-content-on-surface) var(--hub-state-pressed-opacity),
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
        position: relative;
        width: 100%;
        flex: none; // 不被 flex 压缩，保持 40 高，超出交给 .list 滚动
        height: 40px;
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

        .ws-nav {
          display: flex;
          align-items: center;
          gap: var(--hub-spacing-3);
          width: 100%;
          height: 100%;
          padding: 0 var(--hub-spacing-2) 0 var(--hub-spacing-1);
          border-radius: inherit;
          text-align: left;
          &:focus-visible {
            outline: 2px solid var(--hub-color-role-primary);
            outline-offset: -2px;
          }
        }

        // HubIconButton 的实际按钮由 Tooltip 透传，不能依赖父组件的 scoped 属性。
        :deep(.ws-edit) {
          position: absolute;
          right: var(--hub-spacing-2);
          top: 50%;
          transform: translateY(-50%);
          opacity: 0;
          pointer-events: none;
        }

        &:is(:hover, :focus-within) {
          :deep(.ws-edit) { opacity: 1; pointer-events: auto; }
          .ws-count { opacity: 0; }
        }

        @media (hover: none) {
          :deep(.ws-edit) { opacity: 1; pointer-events: auto; }
          .ws-count { opacity: 0; }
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
        }

        .ws-label {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 14px;
        }

        .ws-default {
          flex: none;
          padding-inline: var(--hub-spacing-1);
          border-radius: var(--hub-corner-extra-small);
          background: var(--hub-color-surface-container-high);
          color: var(--hub-color-content-on-surface-variant);
          font-size: var(--hub-type-body-small-size);
          line-height: var(--hub-type-body-small-line-height);
        }

        .ws-count {
          flex: none;
          min-width: var(--hub-control-height-xxs);
          text-align: center;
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
