<template>

    <AlertDialogRoot v-model:open="showDeleteDialog">
    <CollapsibleRoot v-model:open="isOpen" class="cardroot">

        <div class="card-header">
            <ActionTooltip :label="t(isOpen ? 'favorites.collapse' : 'favorites.expand')">
              <CollapsibleTrigger class="fold">
              <ChevronRight class="chevron" :size="14" />
              </CollapsibleTrigger>
            </ActionTooltip>
            <component :is="categoryIcon" :size="16" class="groupIcon" />
            <span class="date">{{ dateText }}</span>
            <span class="time">{{ timeText }}</span>
            <div class="divider"></div>
            <span class="count">{{ t('tabsCard.tabCount', { count: tabs.length }) }}</span>

            <div class="right" @click.stop>
                <ActionTooltip :label="t('tabsCard.openAll')">
                  <button class="actionBtn" @click="openAllTabs">
                      <ExternalLink :size="15" />
                  </button>
                </ActionTooltip>
                <ActionTooltip :label="t(group.isFavorite ? 'tabsCard.unfavoriteGroup' : 'tabsCard.favoriteGroup')">
                  <button class="actionBtn" @click="onToggleFavorite" :class="{ active: group.isFavorite }">
                      <Star :size="15" :fill="group.isFavorite ? 'currentColor' : 'none'" />
                  </button>
                </ActionTooltip>

                <DropdownMenuRoot>
                    <ActionTooltip :label="t('tabsCard.moreActions')">
                      <DropdownMenuTrigger class="actionBtn">
                          <Ellipsis :size="15" />
                      </DropdownMenuTrigger>
                    </ActionTooltip>
                    <DropdownMenuPortal>
                        <DropdownMenuContent class="tabsCard_menu" side="bottom" align="center" :side-offset="4">
            <DropdownMenuItem class="tabsCard_menuItem" @click="onExportGroup">
                <Download :size="14" />
                <span>{{ t('menu.exportGroup') }}</span>
              </DropdownMenuItem>
              <DropdownMenuItem class="tabsCard_menuItem" @click="onImportGroup">
                <Upload :size="14" />
                <span>{{ t('menu.importToGroup') }}</span>
              </DropdownMenuItem>
              <DropdownMenuItem class="tabsCard_menuItem" @click="onShare">
                                <Share2 :size="14" />
                                <span>{{ t('menu.shareGroup') }}</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator class="tabsCard_separator" />

                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger class="tabsCard_menuItem">
                                <Folders :size="14" />
                                <span>{{ t('tabsCard.moveToCategory') }}</span>
                              </DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent class="tabsCard_subMenu" side="right" align="start" :side-offset="6">
                                  <DropdownMenuItem
                                    v-for="cat in categories"
                                    :key="cat.id"
                                    class="tabsCard_menuItem"
                                    @click="moveToCategory(cat.id)"
                                  >
                                    <component :is="CATEGORY_ICONS[cat.icon]" :size="14" />
                                    <span>{{ getCategoryDisplayName(cat) }}</span>
                                    <Check v-if="cat.id === group.categoryId" :size="14" class="tabsCard_menuCheck" />
                                  </DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>

                            <DropdownMenuSeparator class="tabsCard_separator" />
                            <DropdownMenuItem class="tabsCard_menuItem tabsCard_danger" @click="onDelete">
                                <Trash2 :size="14" />
                                <span>{{ t('tabsCard.deleteGroup') }}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenuPortal>
                </DropdownMenuRoot>
            </div>
        </div>

        <CollapsibleContent class="card-content">
            <div v-if="tabs.length === 0" class="emptyTabs">{{ t('tabsCard.emptyTabs') }}</div>
            <SavedLinkRow v-for="tab in tabs" :key="tab.id" :link="tab" :source="tab"
                @select="onSelectGroup(tab.id)" @remove="removeTabFromGroup(tab.id, group.id)" />
        </CollapsibleContent>

    </CollapsibleRoot>

    <AlertDialogPortal>
        <AlertDialogOverlay class="tabsCard_alertOverlay" />
        <AlertDialogContent class="tabsCard_alertContent">
            <AlertDialogTitle class="tabsCard_alertTitle">{{ t('tabsCard.confirmDelete') }}</AlertDialogTitle>
            <AlertDialogDescription class="tabsCard_alertDesc">{{ t('tabsCard.deleteWarning') }}</AlertDialogDescription>
            <div class="tabsCard_alertButtons">
                <AlertDialogCancel class="tabsCard_alertBtn tabsCard_alertCancel">{{ t('tabsCard.cancel') }}</AlertDialogCancel>
                <AlertDialogAction class="tabsCard_alertBtn tabsCard_alertConfirm" @click="confirmDelete">{{ t('tabsCard.confirmDelete') }}</AlertDialogAction>
            </div>
        </AlertDialogContent>
    </AlertDialogPortal>
    </AlertDialogRoot>

</template>

<script setup lang="ts">
    import { computed, ref } from 'vue';
    import { Check, ChevronRight, Download, Ellipsis, ExternalLink, FolderOpen, Folders, Share2, Star, Trash2, Upload, X } from '@lucide/vue';
    import { useI18n } from 'vue-i18n';
import { getCategoryDisplayName } from '@/composables/useI18n';
    import ActionTooltip from '@/components/ActionTooltip.vue'
import SavedLinkRow from './SavedLinkRow.vue';
    import {
        AlertDialogAction,
        AlertDialogCancel,
        AlertDialogContent,
        AlertDialogDescription,
        AlertDialogOverlay,
        AlertDialogPortal,
        AlertDialogRoot,
        AlertDialogTitle,
        CollapsibleContent,
        CollapsibleRoot,
        CollapsibleTrigger,
        DropdownMenuContent,
        DropdownMenuItem,
        DropdownMenuPortal,
        DropdownMenuRoot,
        DropdownMenuSeparator,
        DropdownMenuSub,
        DropdownMenuSubContent,
        DropdownMenuSubTrigger,
        DropdownMenuTrigger,
    } from 'reka-ui';
import { useTabs } from '@/composables/useTabs';
import { useTabGroups } from '@/composables/useTabGroups';
import { useCategories, CATEGORY_ICONS } from '@/composables/useCategories';
import { useExportImport } from '@/composables/useExportImport';
import { useShare } from '@/composables/useShare';

    defineOptions({ name: 'TabsCard' });

    const props = defineProps({
        group: { type: Object, required: true }
    })

const { t } = useI18n()
const { getTabsByGroup } = useTabs()
const { updateGroupCategory, toggleFavorite, removeGroup, removeTabFromGroup, selectGroup, openGroupAsNative } = useTabGroups()
const { list: categories } = useCategories()
const { exportGroup, openImportDialog } = useExportImport()
const { open: openShareDialog } = useShare()

const tabs = computed(() => getTabsByGroup(props.group.id))

const isOpen = ref(true);
const showDeleteDialog = ref(false);

const categoryIcon = computed(() => {
  const cat = categories.value.find(c => c.id === props.group.categoryId)
  return CATEGORY_ICONS[cat?.icon ?? 'all']
})

    const dateText = computed(() => {
        const d = new Date(props.group.createdAt)
        return d.toISOString().slice(0, 10)
    })

    const timeText = computed(() => {
        const d = new Date(props.group.createdAt)
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    })

    function onExportGroup() {
      exportGroup(props.group.id)
    }
    function onImportGroup() {
      openImportDialog({
        mode: 'append-to-group',
        groupId: props.group.id,
        categoryId: props.group.categoryId,
      })
    }
    function onShare() {
      openShareDialog(props.group.id)
    }
    function moveToCategory(categoryId: string) {
      updateGroupCategory(props.group.id, categoryId)
    }
function onSelectGroup(tabId?: string) {
  selectGroup(props.group.id, tabId)
}
    function onDelete() {
        showDeleteDialog.value = true;
    }
    function confirmDelete() {
        removeGroup(props.group.id)
        showDeleteDialog.value = false;
    }
    function onToggleFavorite() {
        toggleFavorite(props.group.id)
    }
    async function openAllTabs() {
        await openGroupAsNative(props.group.id)
    }
</script>

<style lang="scss" scoped>
    .cardroot {
        width: 100%;
        border: 1px solid #edf0f3;
        border-radius: 12px;
        background: #fff;


        .card-header {
            padding-inline: 16px;
            display: flex;
            align-items: center;
            width: 100%;
            height: 50px;
            user-select: none;

            .fold { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 6px; background: transparent; cursor: pointer; }
            .fold:hover { background: #f1f4f8; }
            .chevron {
                flex: none;
                color: #A0A8B8;
                transition: transform 200ms;
            }

            .groupIcon {
                margin-left: 16px;
                flex: none;
                color: #A0A8B8;
            }

            .date {
                margin-left: 16px;
                font-size: 14px;
                font-weight: 600;
                color: #1c1f36;
            }

            .time {
                margin-left: 8px;
                font-size: 14px;
                font-weight: 600;
                color: #1c1f36;
            }

            .divider {
                margin-inline: 8px;
                width: 1px;
                height: 12px;
                background: #f3f6fa;
            }

            .count {
                padding-top: 2px;
                font-size: 12px;
                color: #A0A8B8;
            }
        }

        .right {
            display: flex;
            align-items: center;
            gap: 2px;
            flex: none;
            margin-left: auto;

            .actionBtn {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                border: none;
                border-radius: 6px;
                background: transparent;
                color: #A0A8B8;
                cursor: pointer;
                outline: none;

                &:hover {
                    background: #E8EFFD;
                    color: #1372FD;
                }

                &.active {
                    color: #F59E0B;
                }

                &.active:hover {
                    background: #FEF3C7;
                    color: #F59E0B;
                }
            }
        }

        .card-content {
            border-top: 1px solid #f0f2f6;

            .emptyTabs {
                padding: 32px 16px;
                text-align: center;
                font-size: 13px;
                font-weight: 500;
                color: #a0aec0;
                opacity: 0.35;
            }


        }


    }

    [data-state="open"] .chevron {
        transform: rotate(90deg);
    }

    .card-content[data-state="open"] {
        animation: expand 250ms ease-out;
    }

    .card-content[data-state="closed"] {
        animation: collapse 200ms ease-in;
    }

    @keyframes expand {
        from {
            height: 0;
        }

        to {
            height: var(--reka-collapsible-content-height);
        }
    }

    @keyframes collapse {
        from {
            height: var(--reka-collapsible-content-height);
        }

        to {
            height: 0;
        }
    }
</style>

<style lang="scss">
    .tabsCard_menu {
        min-width: 140px;
        background: #fff;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 4px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 10001;
    }

    .tabsCard_menuItem {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 6px;
        font-size: 13px;
        color: #4A5568;
        cursor: pointer;
        outline: none;

        &[data-highlighted] {
            background: #F7FAFC;
        }
    }

    .tabsCard_danger {
        color: #EF4444;

        &[data-highlighted] {
            background: #FEF2F2;
        }
    }

    .tabsCard_separator {
        height: 1px;
        margin: 4px;
        background: #E2E8F0;
    }

    .tabsCard_subMenu {
        min-width: 140px;
        background: #fff;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 4px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 10001;
    }

    .tabsCard_menuCheck {
        margin-left: auto;
        color: #1372FD;
    }

    .tabsCard_alertOverlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        z-index: 10002;
    }

    .tabsCard_alertContent {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 320px;
        background: #fff;
        border-radius: 12px;
        padding: 24px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
        z-index: 10003;
    }

    .tabsCard_alertTitle {
        font-size: 16px;
        font-weight: 700;
        color: #1a202c;
        margin-bottom: 8px;
    }

    .tabsCard_alertDesc {
        font-size: 13px;
        color: #718096;
        line-height: 1.5;
        margin-bottom: 20px;
    }

    .tabsCard_alertButtons {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
    }

    .tabsCard_alertBtn {
        height: 36px;
        padding: 0 16px;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background 150ms;
    }

    .tabsCard_alertCancel {
        background: #f1f5f9;
        color: #4a5568;

        &:hover {
            background: #e2e8f0;
        }
    }

    .tabsCard_alertConfirm {
        background: #ef4444;
        color: #fff;

        &:hover {
            background: #dc2626;
        }
    }
</style>
