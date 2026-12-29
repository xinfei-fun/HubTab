<script setup lang="ts">
import { computed, nextTick, ref, watch, watchPostEffect } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChartNoAxesCombined, CircleUserRound, Clock, Pencil, Plus, Settings, Star, Trash2 } from '@lucide/vue';
import { useLayout } from '@/composables/useLayout';
import { HubIconButton, HubTooltip } from '@hubtab/ui';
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

const { asideCollapsed: collapsed } = useLayout()
const { t } = useI18n()
const { activeNav, setNav, counts } = useTabGroups()

const { list: categories, defaultCategoryId } = useCategories()
const { allTabs } = useTabs()

const quickItems = computed(() => [
  { id: 'overview', icon: ChartNoAxesCombined, label: t('nav.overview') },
  { id: 'recent', icon: Clock, label: t('nav.recent'), count: counts.value.recent },
  { id: 'favorites', icon: Star, label: t('nav.favorites'), count: counts.value.favorites },
].map(item => ({
  ...item,
  hint: item.count == null ? item.label : item.label + ' · ' + item.count,
})))

const footerItems = [
  { icon: Trash2, label: 'nav.trash' },
  { icon: Settings, label: 'user.settings' },
  { icon: CircleUserRound, label: 'user.login' },
]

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
    hint: label + ' · ' + (tabCounts.value.get(space.id) ?? 0),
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

function revealSelection() {
  listRef.value?.querySelector('.ws-nav[aria-current="page"]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

// 在旧视图卸载前记录偏移。即使选中项不在视口内，也不打断当前浏览位置。
watch(collapsed, async () => {
  const top = listRef.value?.scrollTop ?? 0
  await nextTick()
  if (listRef.value) listRef.value.scrollTop = top
})

async function onWorkspaceClick(id: string) {
  setNav(id)
  await nextTick()
  revealSelection()
}
</script>

<template>
  <div v-if="!collapsed" class="sidebar-expanded">
    <LogoBar />
    <nav class="quick">
      <button
        v-for="item in quickItems" :key="item.id" type="button" class="nav-item"
        :class="{ 'is-active': activeNav === item.id }"
        :aria-current="activeNav === item.id ? 'page' : undefined"
        @click="setNav(item.id)"
      >
        <component :is="item.icon" class="nav-icon" :size="24" />
        <span class="nav-label">{{ item.label }}</span>
        <span v-if="item.count != null" class="nav-count">{{ item.count }}</span>
      </button>
    </nav>

    <!-- 工作空间：标题固定，仅列表滚动 -->
    <section class="workspace">
      <div class="section-title">
        <span class="section-title__text">{{ t('category.mySpaces') }}</span>
        <HubIconButton :icon="Plus" size="xs" :label="t('category.addSpace')" aria-haspopup="dialog"
          @click="dialog?.create($event.currentTarget as HTMLElement)" />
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

    <footer class="footer">
      <div class="divider"></div>
      <div class="footer-body">
        <button v-for="item in footerItems" :key="item.label" type="button" class="nav-item" aria-disabled="true">
          <component :is="item.icon" class="nav-icon" :size="24" aria-hidden="true" />
          <span class="nav-label">{{ t(item.label) }}</span>
        </button>
      </div>
    </footer>
  </div>

  <div v-else class="sidebar-collapsed">
    <LogoBar collapsed />
    <nav class="quick">
      <HubTooltip v-for="item in quickItems" :key="item.id" :label="item.hint" side="right">
        <button type="button" class="rail-button" :aria-label="item.hint"
          :aria-current="activeNav === item.id ? 'page' : undefined" @click="setNav(item.id)">
          <component :is="item.icon" :size="24" />
        </button>
      </HubTooltip>
    </nav>

    <section class="workspace" :aria-label="t('category.mySpaces')">
      <HubTooltip :label="t('category.addSpace')" side="right">
        <button type="button" class="rail-button add-space" :aria-label="t('category.addSpace')"
          aria-haspopup="dialog" @click="dialog?.create($event.currentTarget as HTMLElement)">
          <span class="divider" aria-hidden="true"></span>
          <Plus class="plus" :size="20" aria-hidden="true" />
        </button>
      </HubTooltip>
      <div ref="listRef" class="list">
        <WorkspaceMenu v-for="item in workspaceItems" :key="item.id" :space="item.space"
          @edit="dialog?.edit(item.space, $event)" @remove="deletion?.show(item.space, $event)"
          v-slot="{ open }">
          <div :data-ws-id="item.id">
            <HubTooltip :label="item.hint" side="right" :disabled="open">
              <button type="button" class="rail-button ws-nav" :aria-label="item.hint"
                :aria-current="activeNav === item.id ? 'page' : undefined" @click="onWorkspaceClick(item.id)">
                <span class="ws-badge" :style="{ backgroundColor: item.color }">{{ item.initial }}</span>
              </button>
            </HubTooltip>
          </div>
        </WorkspaceMenu>
      </div>
    </section>

    <footer class="footer">
      <div class="divider"></div>
      <HubTooltip v-for="item in footerItems" :key="item.label" :label="t(item.label)" side="right">
        <button type="button" class="rail-button" :aria-label="t(item.label)" aria-disabled="true">
          <component :is="item.icon" :size="24" aria-hidden="true" />
        </button>
      </HubTooltip>
    </footer>
  </div>

  <WorkspaceDialog ref="dialog" @created="pendingSpace = $event" />
  <DeleteWorkspaceDialog ref="deletion" @deleted="activeNav === $event && setNav(defaultCategoryId || 'overview')" />
</template>

<style scoped lang="scss">
.sidebar-expanded {
  // 外层负责宽度动画，内层按目标宽度排版，避免过渡中挤压图标。
  width: var(--sidebar-width);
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
        background-color: color-mix(
          in srgb,
          var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
          transparent
        );
      }

      &:active {
        background-color: color-mix(
          in srgb,
          var(--hub-color-content-on-surface) var(--hub-state-pressed-opacity),
          transparent
        );
      }

      &.is-active {
        background-color: var(--hub-color-container-primary);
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
        line-height: var(--hub-type-body-medium-line-height);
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

      white-space: nowrap;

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
      overflow-x: hidden;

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
          background-color: color-mix(
            in srgb,
            var(--hub-color-content-on-surface) var(--hub-state-hover-opacity),
            transparent
          );
        }

        &.is-active {
          background-color: var(--hub-color-container-primary);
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
          white-space: nowrap;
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
</style>

<style scoped lang="scss">
.sidebar-collapsed {
  width: var(--sidebar-width);
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: var(--hub-spacing-3);
  color: var(--hub-color-content-on-surface);

  :deep(.logobar) { justify-content: center; }

  .quick, .list, .footer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--hub-spacing-1);
  }

  .quick, .footer {
    flex: none;
    margin-top: var(--hub-spacing-3);
  }

  .divider {
    width: 24px;
    height: 1px;
    background: var(--hub-color-outline-variant);
  }

  .footer .divider { margin-bottom: var(--hub-spacing-2); }

  .rail-button {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: var(--hub-corner-medium);
    color: inherit;
    cursor: pointer;
    background-color: transparent;

    &:not(.ws-nav)[aria-current] {
      background-color: var(--hub-color-container-primary);
      color: var(--hub-color-container-on-primary);
    }

    &:hover { --layer: var(--hub-state-hover-opacity); }
    &:active { --layer: var(--hub-state-pressed-opacity); }
    &:not(.ws-nav):is(:hover, :active) {
      --overlay: color-mix(in srgb, currentColor var(--layer), transparent);
      background-image: linear-gradient(var(--overlay), var(--overlay));
    }
    &:focus-visible {
      outline: 2px solid var(--hub-color-role-primary);
      outline-offset: -2px;
    }
  }

  // 40 + 4 与展开态的 12 + 28 + 4 等高。整个中段都能唤出加号。
  .workspace {
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--hub-spacing-1);

    .add-space {
      width: var(--hub-control-height-xs);
      height: var(--hub-control-height-xs);
      margin-block: calc((40px - var(--hub-control-height-xs)) / 2);
      border-radius: var(--hub-corner-small);
    }

    .divider, .plus {
      grid-area: 1 / 1;
      @media (prefers-reduced-motion: no-preference) {
        transition: opacity 120ms ease;
      }
    }
    .plus { opacity: 0; }
    &:hover, &:focus-within {
      .divider { opacity: 0; }
      .plus { opacity: 1; }
    }
    @media (hover: none) {
      .divider { opacity: 0; }
      .plus { opacity: 1; }
    }
  }

  .list {
    width: 100%;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
  }

  .ws-nav {
    position: relative;

    // 按钮起点为 X=12，圆点中心固定在侧栏 X=8。
    &[aria-current="page"]::before {
      content: '';
      position: absolute;
      left: -4px;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--hub-color-role-primary);
      pointer-events: none;
    }

    &:hover .ws-badge { transform: scale(calc(32 / 28)); }
  }

  .ws-badge {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: var(--hub-corner-small);
    font-size: 14px;
    font-weight: normal;
    color: #242937;
    @media (prefers-reduced-motion: no-preference) {
      transition: transform 120ms ease;
    }
  }
}
</style>
