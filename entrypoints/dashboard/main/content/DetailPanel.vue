<template>
    <div class="detail-container" :class="{ 'is-empty': !selectedGroup }">
        <!-- 空状态 -->
        <div v-if="!selectedGroup" class="empty-state">
            <div class="empty-box">
                <Monitor :size="32" stroke-width="1.2" class="empty-icon" />
                <span class="empty-text">选择标签页查看预览</span>
            </div>
        </div>

        <!-- 详情面板内容 -->
        <div v-else class="panel-content">
            <!-- 头部 -->
            <div class="header">
                <div class="header-left">
                    <Folder :size="14" class="group-icon" />
                    <span class="title">{{ groupTitle }}</span>
                </div>
                <div class="header-right">
                    <button class="icon-btn" :class="{ active: selectedGroup?.isFavorite }" @click="toggleFavorite(selectedGroup.id)" title="收藏">
                        <Star :size="14" />
                    </button>
                    <button class="icon-btn" @click="handleClose" title="关闭">
                        <X :size="14" />
                    </button>
                </div>
            </div>

            <!-- 子头部 -->
            <div class="subheader">
                <span class="tab-count">{{ tabs.length }} 个标签</span>
                <span class="divider">|</span>
                <span class="source">
                    <AppWindow :size="13" class="chrome-icon" />
                    收纳于 {{ categoryName }} 窗口
                </span>
            </div>

            <!-- 16:9 网页预览图 -->
            <div class="preview-container">
                <div class="web-preview generic-web">
                    <div class="generic-globe">
                        <Globe :size="32" stroke-width="1.2" />
                    </div>
                    <h1 class="generic-title">{{ activeTab?.title || 'Web Page' }}</h1>
                    <p class="generic-desc">{{ activeTab?.domain || 'webpage' }}</p>
                </div>
            </div>

            <div class="divider-line"></div>

            <!-- 标签列表 -->
            <span class="tab-list-title">标签列表</span>
            <div class="tab-list-section">
                <div class="preview-tabs">
                    <div 
                        v-for="tab in tabs" 
                        :key="tab.id" 
                        class="preview-tab-item"
                        :class="{ active: activeTabId === tab.id }"
                        @click="activeTabId = tab.id"
                    >
                        <img v-if="tab.favicon" :src="tab.favicon" class="favicon" />
                        <Globe v-else :size="14" class="globe-icon" />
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
    import { useTabGroups } from '@/composables/useTabGroups';
    import { useTabs } from '@/composables/useTabs';

    defineOptions({ name: 'DetailPanel' });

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
        const prefix = isToday ? '今天' : d.toISOString().slice(0, 10)
        const time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
        return prefix + ' ' + time
    })

    const categoryName = computed(() => {
        const g = selectedGroup.value
        if (!g) return ''
        const map: Record<string, string> = { uncategorized: '默认', work: '工作', personal: '个人', study: '学习' }
        return map[g.categoryId] || g.categoryId
    })

    const activeTab = computed(() => tabs.value.find(t => t.id === activeTabId.value))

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

    // 空状态样式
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

    // 详情内容
    .panel-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 20px;
        overflow: hidden;
    }

    // 头部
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
                    background: #fef3c7;
                }
            }
        }
    }

    // 子头部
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

            .chrome-icon {
                color: #4285F4;
            }
        }
    }

    // 16:9 网页预览图
    .preview-container {
        width: 100%;
        aspect-ratio: 16 / 9;
        margin-top: 16px;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid #edf2f7;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        background: #f7fafc;
    }

    // CSS Web Previews (模拟高保真网页缩略图)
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

    // React 网页模拟
    .react-web {
        background: #23272f;
        color: #149eca;

        .react-logo-wrapper {
            position: relative;
            width: 44px;
            height: 44px;
            margin-bottom: 4px;
            animation: react-spin 20s linear infinite;

            .react-logo-core {
                position: absolute;
                top: 50%;
                left: 50%;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #149eca;
                transform: translate(-50%, -50%);
                box-shadow: 0 0 10px #149eca;
            }

            .react-logo-orbit {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                border: 1.5px solid rgba(20, 158, 202, 0.4);
                border-radius: 50%;

                &.o1 { transform: scaleX(0.3); }
                &.o2 { transform: scaleX(0.3) rotate(60deg); }
                &.o3 { transform: scaleX(0.3) rotate(120deg); }
            }
        }

        .react-title {
            font-size: 16px;
            font-weight: 700;
            color: #fff;
            margin: 0;
        }

        .react-desc {
            font-size: 8px;
            color: #ebedf0;
            opacity: 0.8;
            margin: 2px 0 6px 0;
            max-width: 180px;
        }

        .react-buttons {
            display: flex;
            gap: 6px;

            .btn {
                font-size: 7px;
                padding: 3px 8px;
                border-radius: 99px;
                font-weight: 600;

                &.primary {
                    background: #149eca;
                    color: #fff;
                }

                &.secondary {
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;
                }
            }
        }
    }

    // TS 网页模拟
    .ts-web {
        background: #3178c6;
        color: #fff;

        .ts-box {
            font-size: 24px;
            font-weight: 800;
            border: 3px solid #fff;
            padding: 2px 8px;
            border-radius: 6px;
            margin-bottom: 6px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }

        .ts-title {
            font-size: 16px;
            font-weight: 700;
            margin: 0;
        }

        .ts-desc {
            font-size: 9px;
            color: rgba(255, 255, 255, 0.9);
            margin: 4px 0 0 0;
        }
    }

    // Vite 网页模拟
    .vite-web {
        background: #111;
        overflow: hidden;

        .vite-glow {
            position: absolute;
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(189, 52, 254, 0.2) 0%, rgba(255, 198, 0, 0.1) 60%, transparent 100%);
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            filter: blur(10px);
        }

        .vite-logo {
            position: relative;
            width: 44px;
            height: 44px;
            margin-bottom: 4px;

            .vite-v {
                font-size: 32px;
                font-weight: 900;
                background: linear-gradient(135deg, #bd34fe 30%, #41d1ff);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }

            .vite-bolt {
                position: absolute;
                font-size: 16px;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -40%);
                text-shadow: 0 0 8px #ffc600;
            }
        }

        .vite-title {
            font-size: 16px;
            font-weight: 700;
            color: #fff;
            margin: 0;
        }

        .vite-desc {
            font-size: 9px;
            background: linear-gradient(135deg, #ffc600, #bd34fe);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin: 4px 0 0 0;
            font-weight: 600;
        }
    }

    // GitHub 网页模拟
    .github-web {
        background: #0d1117;
        color: #f0f6fc;

        .github-icon-wrapper {
            background: #161b22;
            padding: 8px;
            border-radius: 50%;
            border: 1px solid #30363d;
            margin-bottom: 6px;
        }

        .github-title {
            font-size: 15px;
            font-weight: 600;
            margin: 0;
        }

        .github-desc {
            font-size: 9px;
            color: #8b949e;
            margin: 4px 0 0 0;
        }
    }

    // 通用网页模拟
    .generic-web {
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        color: #4a5568;

        .generic-globe {
            background: rgba(255, 255, 255, 0.75);
            padding: 8px;
            border-radius: 50%;
            margin-bottom: 6px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.05);
            color: #718096;
        }

        .generic-title {
            font-size: 13px;
            font-weight: 600;
            margin: 0;
            max-width: 220px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .generic-desc {
            font-size: 9px;
            color: #718096;
            margin: 4px 0 0 0;
            font-family: monospace;
        }
    }

    // 网页切换动画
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

    // 详情内标签列表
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

            .favicon {
                width: 14px;
                height: 14px;
                border-radius: 2px;
                flex: none;
                margin-right: 8px;
            }

            .globe-icon {
                color: #a0aec0;
                flex: none;
                margin-right: 8px;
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

    // Keyframes
    @keyframes react-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
</style>