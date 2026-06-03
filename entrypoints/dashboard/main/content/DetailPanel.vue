<template>
    <div class="detail-container" :class="{ 'is-empty': !selectedGroup }">
        <div v-if="!selectedGroup" class="empty-state">
            <div class="empty-box">
                <Monitor :size="32" stroke-width="1.2" class="empty-icon" />
                <span class="empty-text">{{ t('detail.emptyState') }}</span>
            </div>
        </div>

        <div v-else class="panel-content">
            <div class="header">
                <div class="header-left">
                    <Folder :size="14" class="group-icon" />
                    <span class="title">{{ groupTitle }}</span>
                </div>
                <div class="header-right">
                    <button class="icon-btn" :class="{ active: selectedGroup?.isFavorite }" @click="toggleFavorite(selectedGroup.id)" :title="t('detail.favorite')">
                        <Star :size="14" :fill="selectedGroup?.isFavorite ? 'currentColor' : 'none'" />
                    </button>
                    <button class="icon-btn" @click="handleClose" :title="t('detail.close')">
                        <X :size="14" />
                    </button>
                </div>
            </div>

            <div class="subheader">
                <span class="tab-count">{{ t('detail.tabCount', { count: tabs.length }) }}</span>
                <span class="divider">|</span>
                <span v-if="selectedGroup" class="source">
                    <AppWindow :size="14" class="window-icon" />
                    {{ t('detail.savedFrom') }}
                    <BrowserIcon :browser="selectedGroup.sourceBrowser ?? 'other'" />
                </span>
            </div>

            <div class="preview-container" :class="{ clickable: !isLoading }" @click="onPreviewClick">
                <span v-if="activeTab?.chromeGroupId && activeTab.chromeGroupTitle" class="previewGroupTile" :style="{ backgroundColor: activeTab.chromeGroupColor || '' }">{{ activeTab.chromeGroupTitle }}</span>
                <div v-if="isLoading" class="web-preview preview-skeleton">
                    <div class="skeleton-block skeleton-img" />
                    <div class="skeleton-block skeleton-title" />
                    <div class="skeleton-block skeleton-desc" />
                </div>

                <img
                    v-else-if="currentScreenshot"
                    class="web-preview preview-img"
                    :src="currentScreenshot"
                    :alt="activeTab?.title"
                />

                <div v-else-if="currentOg" class="web-preview preview-og">
                    <img
                        v-if="currentOg.image && !ogImageError"
                        :src="currentOg.image"
                        class="og-image"
                        @error="onOgImageError"
                    />
                    <div class="og-text">
                        <div class="og-title">{{ currentOg.title || activeTab?.title }}</div>
                        <div class="og-desc">{{ currentOg.description }}</div>
                        <div class="og-meta">
                            <Globe :size="12" />
                            <span>{{ activeTab?.domain }}</span>
                            <template v-if="currentOg.siteName">
                                <span class="og-sep">·</span>
                                <span>{{ currentOg.siteName }}</span>
                            </template>
                        </div>
                    </div>
                </div>

                <div v-else class="web-preview preview-fallback">
                    <div class="fallback-globe">
                        <Globe :size="32" stroke-width="1.2" />
                    </div>
                    <div class="fallback-title">{{ activeTab?.title || 'Web Page' }}</div>
                    <p class="fallback-desc">{{ activeTab?.domain || 'webpage' }}</p>
                </div>
            </div>

            <div class="divider-line"></div>

            <span class="tab-list-title">{{ t('detail.tabList') }}</span>
            <div class="tab-list-section">
                <div class="preview-tabs">
                    <div 
                        v-for="tab in tabs" 
                        :key="tab.id" 
                        class="preview-tab-item"
                        :class="{ active: activeTabId === tab.id }"
                        @click="activeTabId = tab.id"
                    >
                        <span v-if="tab.chromeGroupId" class="faviconRing" :style="{ borderColor: tab.chromeGroupColor || '' }">
                            <SmartImage :src="tab.favicon" :domain="tab.domain" :width="14" :height="14" class="tab-icon" />
                        </span>
                        <SmartImage v-else :src="tab.favicon" :domain="tab.domain" :width="14" :height="14" class="tab-icon" />
                        <span class="tab-title" :title="tab.title">{{ tab.title }}</span>
                        <span class="tab-domain">{{ tab.domain }}</span>
                        <a :href="tab.url" target="_blank" rel="noopener noreferrer" class="external-link" @click.stop>
                            <ExternalLink :size="12" />
                        </a>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup lang="ts">
    import { computed, ref, watch } from 'vue';
import { Monitor, Star, AppWindow, Folder, Globe, ExternalLink, X } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import SmartImage from '@/components/SmartImage.vue';
import BrowserIcon from '@/components/BrowserIcon.vue';
import { useTabGroups } from '@/composables/useTabGroups';
import { useTabs } from '@/composables/useTabs';
import { usePagePreview } from '@/composables/usePagePreview';

    defineOptions({ name: 'DetailPanel' });

    const { t } = useI18n()

    const { selectedGroup, selectedTabId, toggleFavorite, clearSelection } = useTabGroups()
    const { getTabsByGroup } = useTabs()

    const activeTabId = ref<string | null>(null)

    const tabs = computed(() => {
        if (!selectedGroup.value) return []
        return getTabsByGroup(selectedGroup.value.id)
    })

watch([selectedGroup, tabs, selectedTabId], () => {
  if (selectedTabId.value && tabs.value.find(t => t.id === selectedTabId.value)) {
    activeTabId.value = selectedTabId.value
  } else if (tabs.value.length > 0 && !tabs.value.find(t => t.id === activeTabId.value)) {
    activeTabId.value = tabs.value[0].id
  }
})

    const groupTitle = computed(() => {
        const g = selectedGroup.value
        if (!g) return ''
        const d = new Date(g.createdAt)
        const today = new Date()
        const isToday = d.toDateString() === today.toDateString()
        const prefix = isToday ? t('detail.today') : d.toISOString().slice(0, 10)
        const time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
        return prefix + ' ' + time
    })

    const activeTab = computed(() => tabs.value.find(t => t.id === activeTabId.value))

    const { ogCache, screenshotCache, loadingUrls, fetchPreview } = usePagePreview()

    const activeUrl = computed(() => activeTab.value?.url ?? '')

    const currentOg = computed(() => {
      if (!activeUrl.value) return null
      return ogCache.value.get(activeUrl.value) ?? null
    })

    const currentScreenshot = computed(() => {
      if (!activeUrl.value) return null
      return screenshotCache.value.get(activeUrl.value) ?? null
    })

    const isLoading = computed(() => loadingUrls.value.has(activeUrl.value))

    watch(activeUrl, (url) => {
      if (url && ogCache.value.get(url) === undefined) {
        fetchPreview(url)
      }
    }, { immediate: true })

    const ogImageError = ref(false)

    function onOgImageError() {
      ogImageError.value = true
    }

    watch(activeUrl, () => {
      ogImageError.value = false
    })

    function onPreviewClick() {
      const url = activeTab.value?.url
      if (!url || isLoading.value) return
      window.open(url, '_blank', 'noopener,noreferrer')
    }

    function handleClose() {
        clearSelection()
    }
</script>

<style lang="scss" scoped>
    .detail-container {
        width: 100%;
        height: 100%;
        background: #fff;
        border: 1px solid #edf0f3;
        border-radius: 12px;
        box-sizing: border-box;
        position: relative;
        display: flex;
        flex-direction: column;
        overflow: hidden;

        &.is-empty {
            background: transparent;
            border-color: transparent;
        }
    }

    .empty-state {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: #fdfdfd;

        .empty-box {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            aspect-ratio: 16 / 9;
            border: 1.5px dashed #e2e8f0;
            border-radius: 10px;
            color: #a0aec0;
            opacity: 0.35;
            transition: opacity 200ms;

            &:hover {
                opacity: 0.5;
            }

            .empty-icon {
                color: #718096;
                margin-bottom: 12px;
            }

            .empty-text {
                font-size: 13px;
                font-weight: 500;
            }
        }
    }

    .panel-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 20px;
        overflow: hidden;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .header-left {
            display: flex;
            align-items: center;
            gap: 8px;

            .title {
                font-size: 16px;
                font-weight: 700;
                color: #1a202c;
            }

            .group-icon {
                color: #a0aec0;
                flex: none;
            }
        }

        .header-right {
            display: flex;
            align-items: center;
            gap: 4px;

            .icon-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                background: none;
                border: none;
                border-radius: 6px;
                color: #a0aec0;
                cursor: pointer;
                transition: all 150ms;

                &:hover {
                    background: #f7fafc;
                    color: #4a5568;
                }

                &.active {
                    color: #f59e0b;
                }

                &.active:hover {
                    color: #f59e0b;
                    background: #fef3c7;
                }
            }
        }
    }

    .subheader {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #718096;
        margin-top: 6px;

        .divider {
            color: #e2e8f0;
        }

        .source {
            display: flex;
            align-items: center;
            gap: 4px;

            .window-icon {
                color: #4285F4;
            }
        }
    }

    .preview-container {
        width: 100%;
        aspect-ratio: 16 / 9;
        margin-top: 16px;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid #edf2f7;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        background: #f7fafc;
        cursor: pointer;
        user-select: none;
        position: relative;
    }

    .previewGroupTile {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 1;
        height: 20px;
        padding: 0 6px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: 600;
        color: #fff;
        line-height: 20px;
        white-space: nowrap;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .web-preview {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 12px;
        box-sizing: border-box;
        user-select: none;
    }

    .preview-skeleton {
        padding: 0;
        gap: 8px;

        .skeleton-block {
            background: #e2e8f0;
            border-radius: 6px;
            animation: shimmer 1.5s ease-in-out infinite;
        }

        .skeleton-img {
            width: 100%;
            height: 55%;
            border-radius: 8px 8px 0 0;
            background: #edf2f7;
            flex: none;
        }

        .skeleton-title {
            width: 70%;
            height: 14px;
            flex: none;
        }

        .skeleton-desc {
            width: 90%;
            height: 10px;
            flex: none;
        }
    }

    .preview-img {
        padding: 0;
        border: none;
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        background: #e2e8f0;
    }

    .preview-og {
        padding: 0;
        gap: 0;
        display: block;
        text-align: left;

        .og-image {
            width: 100%;
            height: 55%;
            object-fit: cover;
            display: block;
            border-radius: 8px 8px 0 0;
            background: #e2e8f0;
        }

        .og-text {
            padding: 10px 12px;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .og-title {
            font-size: 13px;
            font-weight: 600;
            color: #1a202c;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .og-desc {
            font-size: 11px;
            color: #718096;
            line-height: 1.4;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .og-meta {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            color: #a0aec0;
            margin-top: 2px;
        }

        .og-sep {
            color: #cbd5e0;
        }
    }

    .preview-fallback {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        color: #4a5568;

        .fallback-globe {
            background: rgba(255, 255, 255, 0.75);
            padding: 8px;
            border-radius: 50%;
            margin-bottom: 6px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.05);
            color: #718096;
        }

        .fallback-title {
            font-size: 13px;
            font-weight: 600;
            margin: 0;
            max-width: 220px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .fallback-desc {
            font-size: 9px;
            color: #718096;
            margin: 4px 0 0 0;
            font-family: monospace;
        }
    }

    .fade-enter-active, .fade-leave-active {
        transition: opacity 200ms ease;
    }
    .fade-enter-from, .fade-leave-to {
        opacity: 0;
    }

    .divider-line {
        height: 1px;
        background: #f1f5f9;
        margin-block: 16px;
    }

    .tab-list-section {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow-y: auto;

        &::-webkit-scrollbar {
            width: 3px;
        }
        &::-webkit-scrollbar-track {
            background: transparent;
        }
        &::-webkit-scrollbar-thumb {
            background: transparent;
            border-radius: 99px;
        }
        &:hover::-webkit-scrollbar-thumb {
            background: rgba(0, 0, 0, 0.12);
        }
        scrollbar-width: thin;
        scrollbar-color: transparent transparent;
    }

    .tab-list-title {
        font-size: 13px;
        font-weight: 700;
        color: #4a5568;
        margin-bottom: 8px;
    }

    .preview-tabs {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-top: 4px;

        .preview-tab-item {
            display: flex;
            align-items: center;
            padding: 8px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 150ms;
            position: relative;
            border-left: 2px solid transparent;

            &:hover {
                background: #f7fafc;
                
                .external-link {
                    opacity: 1;
                }
            }

            &.active {
                background: #e8effd;
                border-left-color: #1372FD;

                .tab-title {
                    color: #1372FD;
                    font-weight: 600;
                }
                .tab-domain {
                    color: #619afc;
                }
            }

            .tab-icon {
                margin-right: 8px;
            }

            .faviconRing {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                border: 2px solid transparent;
                border-radius: 4px;
                flex: none;

                .tab-icon {
                    margin-right: 0;
                }
            }

            .tab-title {
                font-size: 12px;
                font-weight: 500;
                color: #2d3748;
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                margin-right: 12px;
                flex: 1;
            }

            .tab-domain {
                font-size: 11px;
                color: #a0aec0;
                flex: none;
                margin-right: 28px;
            }

            .external-link {
                position: absolute;
                right: 8px;
                color: #a0aec0;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 150ms, color 150ms;

                &:hover {
                    color: #1372FD;
                }
            }
        }
    }

    @keyframes shimmer {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.4; }
    }
</style>
