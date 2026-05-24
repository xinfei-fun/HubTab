<template>
    <div class="detail-container">
        <!-- 空状态 -->
        <div v-if="isEmpty" class="empty-state">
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
                    <span class="title">今天 10:30</span>
                    <button class="pin-btn" :class="{ pinned: isPinned }" @click="isPinned = !isPinned" title="固定">
                        <Pin :size="14" />
                    </button>
                </div>
                <button class="delete-btn" @click="handleDeleteGroup" title="删除分组">
                    <Trash2 :size="14" />
                    <span>删除</span>
                </button>
            </div>

            <!-- 子头部 -->
            <div class="subheader">
                <span class="tab-count">{{ tabs.length }} 个标签</span>
                <span class="divider">|</span>
                <span class="source">
                    <AppWindow :size="13" class="chrome-icon" />
                    收纳于 Chrome 窗口
                </span>
            </div>

            <!-- 16:9 网页预览图 -->
            <div class="preview-container">
                <transition name="fade" mode="out-in">
                    <!-- CSS 模拟：React -->
                    <div v-if="activeTabId === '1'" key="react" class="web-preview react-web">
                        <div class="react-logo-wrapper">
                            <div class="react-logo-core"></div>
                            <div class="react-logo-orbit o1"></div>
                            <div class="react-logo-orbit o2"></div>
                            <div class="react-logo-orbit o3"></div>
                        </div>
                        <h1 class="react-title">React</h1>
                        <p class="react-desc">The library for web and native user interfaces</p>
                        <div class="react-buttons">
                            <span class="btn primary">Learn React</span>
                            <span class="btn secondary">API Reference</span>
                        </div>
                    </div>

                    <!-- CSS 模拟：TypeScript -->
                    <div v-else-if="activeTabId === '2'" key="ts" class="web-preview ts-web">
                        <div class="ts-box">TS</div>
                        <h1 class="ts-title">TypeScript</h1>
                        <p class="ts-desc">JavaScript with syntax for types.</p>
                    </div>

                    <!-- CSS 模拟：Vite -->
                    <div v-else-if="activeTabId === '3'" key="vite" class="web-preview vite-web">
                        <div class="vite-glow"></div>
                        <div class="vite-logo">
                            <div class="vite-v">V</div>
                            <div class="vite-bolt">⚡</div>
                        </div>
                        <h1 class="vite-title">Vite</h1>
                        <p class="vite-desc">Next Generation Frontend Tooling</p>
                    </div>

                    <!-- CSS 模拟：GitHub -->
                    <div v-else-if="activeTabId === '5'" key="github" class="web-preview github-web">
                        <div class="github-icon-wrapper">
                            <svg class="github-octocat" viewBox="0 0 16 16" width="36" height="36" fill="currentColor">
                                <path d="M8 0c4.42 0 8 3.58 8 8a8.01 8.01 0 0 1-5.04 7.43c-.4.08-.55-.17-.55-.38 0-.19.01-.82.01-1.49 2.24.49 2.71-.54 2.71-.54.36-.92.87-1.17.87-1.17.72-.49-.05-.48-.05-.48.8.06 1.22.82 1.22.82.71 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.03 2.2-1.03 2.2-1.03.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
                            </svg>
                        </div>
                        <h1 class="github-title">GitHub</h1>
                        <p class="github-desc">Where the world builds software</p>
                    </div>

                    <!-- CSS 模拟：通用 MDN / 其他 -->
                    <div v-else key="generic" class="web-preview generic-web">
                        <div class="generic-globe">
                            <Globe :size="32" stroke-width="1.2" />
                        </div>
                        <h1 class="generic-title">{{ activeTab?.title || 'Web Page' }}</h1>
                        <p class="generic-desc">{{ activeTab?.domain || 'webpage' }}</p>
                    </div>
                </transition>
            </div>

            <!-- 描述 -->
            <div class="section-block">
                <div class="section-title">
                    <span>描述</span>
                    <button class="edit-btn" title="编辑描述">
                        <PencilLine :size="13" />
                    </button>
                </div>
                <div class="description-placeholder">
                    点击添加描述...
                </div>
            </div>

            <!-- 基本属性列表 -->
            <div class="info-list">
                <div class="info-item">
                    <span class="info-label">标签数量</span>
                    <span class="info-value">{{ tabs.length }}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">收纳时间</span>
                    <span class="info-value">2024-05-20 10:30</span>
                </div>
                <div class="info-item">
                    <span class="info-label">所在分组</span>
                    <span class="info-value">
                        <Folder :size="12" class="folder-icon" />
                        工作
                    </span>
                </div>
            </div>

            <div class="divider-line"></div>

            <!-- 标签列表 -->
            <div class="tab-list-section">
                <div class="section-title">
                    <span>标签列表</span>
                </div>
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

        <!-- 临时重置按钮（为了方便预览空状态） -->
        <button v-if="!isEmpty" class="demo-reset-btn" @click="isEmpty = true" title="模拟空状态">
            清空选中
        </button>
        <button v-else class="demo-restore-btn" @click="isEmpty = false" title="模拟选中状态">
            点击选中卡片
        </button>
    </div>
</template>

<script setup>
    import { ref, computed } from 'vue';
    import { Monitor, Pin, Trash2, AppWindow, PencilLine, Folder, Globe, ExternalLink } from '@lucide/vue';

    defineOptions({ name: 'DetailPanel' });

    // 是否为空状态（默认不为空，以便直接展示精美的详情页）
    const isEmpty = ref(false);
    const isPinned = ref(false);
    const activeTabId = ref('1');

    const tabs = [
        { id: '1', title: 'React 官方文档 - 学习 React', url: 'https://react.dev', domain: 'react.dev', favicon: 'https://react.dev/favicon.ico' },
        { id: '2', title: 'TypeScript: JavaScript With Syntax For Types.', url: 'https://typescriptlang.org', domain: 'typescriptlang.org', favicon: 'https://typescriptlang.org/favicon.ico' },
        { id: '3', title: 'Vite 官方文档 | 下一代前端工具链', url: 'https://vitejs.dev', domain: 'vitejs.dev', favicon: 'https://vitejs.dev/favicon.svg' },
        { id: '4', title: 'ESLint - Pluggable JavaScript Linter', url: 'https://eslint.org', domain: 'eslint.org', favicon: 'https://eslint.org/favicon.ico' },
        { id: '5', title: 'GitHub - facebook/react: A declarative, efficient...', url: 'https://github.com', domain: 'github.com', favicon: 'https://github.com/favicon.ico' },
        { id: '6', title: 'MDN Web Docs', url: 'https://developer.mozilla.org', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico' },
        { id: '7', title: 'JavaScript | MDN', url: 'https://developer.mozilla.org', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico' },
        { id: '8', title: 'CSS: Cascading Style Sheets | MDN', url: 'https://developer.mozilla.org', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico' }
    ];

    const activeTab = computed(() => tabs.find(t => t.id === activeTabId.value));

    function handleDeleteGroup() {
        isEmpty.value = true;
    }
</script>

<style lang="scss" scoped>
    .detail-container {
        width: 100%;
        height: 100%;
        background: #fff;
        border: 2px solid #edf0f3;
        border-radius: 12px;
        box-sizing: border-box;
        position: relative;
        display: flex;
        flex-direction: column;
        overflow: hidden;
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
        overflow-y: auto;
        
        &::-webkit-scrollbar {
            width: 6px;
        }
        &::-webkit-scrollbar-track {
            background: transparent;
        }
        &::-webkit-scrollbar-thumb {
            background: rgba(0, 0, 0, 0.08);
            border-radius: 99px;
        }
        &::-webkit-scrollbar-thumb:hover {
            background: rgba(0, 0, 0, 0.16);
        }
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

            .pin-btn {
                background: none;
                border: none;
                cursor: pointer;
                color: #a0aec0;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 4px;
                border-radius: 4px;
                transition: background 150ms, color 150ms;

                &:hover {
                    background: #f7fafc;
                    color: #718096;
                }

                &.pinned {
                    color: #ef4444;
                    background: #fee2e2;
                }
            }
        }

        .delete-btn {
            display: flex;
            align-items: center;
            gap: 4px;
            background: none;
            border: 1px solid #fed7d7;
            padding: 4px 8px;
            border-radius: 6px;
            color: #ef4444;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: all 150ms;

            &:hover {
                background: #fef2f2;
                border-color: #feb2b2;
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

    // 区块通用
    .section-block {
        margin-top: 20px;
    }

    .section-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        font-weight: 700;
        color: #4a5568;
        margin-bottom: 8px;

        .edit-btn {
            background: none;
            border: none;
            color: #a0aec0;
            cursor: pointer;
            padding: 2px;
            border-radius: 4px;
            display: flex;
            align-items: center;

            &:hover {
                color: #718096;
                background: #f7fafc;
            }
        }
    }

    .description-placeholder {
        font-size: 13px;
        color: #cbd5e1;
        font-weight: 500;
        padding-block: 4px;
    }

    // 基本属性列表
    .info-list {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;

        .info-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 12px;

            .info-label {
                color: #a0aec0;
                font-weight: 500;
            }

            .info-value {
                color: #4a5568;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 4px;

                .folder-icon {
                    color: #718096;
                }
            }
        }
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
        min-height: 200px;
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

    // 演示辅助按钮
    .demo-reset-btn {
        position: absolute;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        background: #1a202c;
        color: #fff;
        border: none;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        opacity: 0;
        transition: opacity 200ms;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);

        &:hover {
            opacity: 1;
            background: #2d3748;
        }
    }

    .demo-restore-btn {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #1372FD;
        color: #fff;
        border: none;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(19, 114, 253, 0.3);
        transition: background 150ms;

        &:hover {
            background: #0d5edb;
        }
    }

    .detail-container:hover .demo-reset-btn {
        opacity: 0.7;
    }

    // Keyframes
    @keyframes react-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
</style>