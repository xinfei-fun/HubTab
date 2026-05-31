<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="content">
        <div class="header">
          <div>
            <DialogTitle class="title">{{ titleText }}</DialogTitle>
            <DialogDescription class="desc">{{ descriptionText }}</DialogDescription>
          </div>
          <span class="modeBadge">{{ modeBadgeText }}</span>
        </div>

        <div class="panelGrid">
          <section class="panel inputPanel">
            <div class="panelHead">
              <span class="step">1</span>
              <div>
                <h3>粘贴数据</h3>
                <p>{{ inputHint }}</p>
              </div>
            </div>
            <textarea id="k_textarea" ref="textareaEl" v-model="inputText" class="textarea" rows="5"
              :placeholder="placeholderText" />
          </section>

          <section class="panel targetPanel">
            <div class="panelHead">
              <span class="step">2</span>
              <div>
                <h3>导入目标</h3>
                <p>{{ targetHint }}</p>
              </div>
            </div>

            <div v-if="isAppendMode" class="targetBox">
              <span class="targetLabel">当前标签组</span>
              <strong>{{ currentGroupLabel }}</strong>
            </div>
            <label v-else class="selectField">
              <span>选择分类</span>
              <div class="selectWrap">
                <select v-model="targetCategoryId" class="catSelect">
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ getCategoryDisplayName(cat.id, cat.name) }}
                  </option>
                </select>
                <ChevronDown :size="16" class="selectIcon" />
              </div>
            </label>
          </section>
        </div>

        <section class="console">
          <div class="consoleHead">
            <div class="panelHead compact">
              <span class="step">3</span>
              <div>
                <h3>校验与结果</h3>
                <p>{{ consoleHint }}</p>
              </div>
            </div>
            <button class="btn btnGhost" :disabled="!canResolveTitles || isResolvingTitles || phase === 'importing'"
              @click="onResolveTitles">
              <Wand2 :size="14" />
              {{ isResolvingTitles ? '补全中' : '自动补全标题' }}
            </button>
          </div>

          <div class="consoleBody" :class="consoleState">
            <template v-if="phase === 'success'">
              <CheckCircle2 :size="16" class="icon" />
              <span>{{ successText }}</span>
            </template>
            <template v-else-if="phase === 'error'">
              <AlertCircle :size="16" class="icon"/>
              <span>{{ errorMessage }}</span>
            </template>
            <template v-else-if="parseErrors.length > 0">
              <AlertCircle :size="16" class="icon"/>
              <div class="messageStack">
                <span v-for="err in parseErrors" :key="err.line">
                  第 {{ err.line }} 行：{{ err.reason }}
                </span>
              </div>
            </template>
            <template v-else-if="hasResult && totalTabs > 0">
              <CheckCircle2 :size="16" class="icon"/>
              <div class="messageStack">
                <span>{{ previewText }}</span>
                <span v-for="note in visibleNotes" :key="note" class="muted">{{ note }}</span>
              </div>
            </template>
            <template v-else>
              <ClipboardList :size="16" class="icon"/>
              <span>等待粘贴标签数据</span>
            </template>
          </div>
        </section>

        <div class="actions">
          <button class="btn btnCancel" @click="onClose">取消</button>
          <button class="btn btnPrimary" :disabled="!canImport || phase === 'importing'" @click="onImport">
            <LoaderCircle v-if="phase === 'importing'" :size="14" class="spin" />
            {{ phase === 'importing' ? '导入中' : primaryText }}
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import {
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
  } from 'reka-ui';
  import { AlertCircle, CheckCircle2, ChevronDown, ClipboardList, LoaderCircle, Wand2 } from '@lucide/vue';
  import { useCategories } from '@/composables/useCategories';
  import {
    parseImportText,
    resolveImportTitle,
    useExportImport,
    type ImportMode,
  } from '@/composables/useExportImport';
  import { getCategoryDisplayName } from '@/composables/useI18n';
  import { useTabGroups } from '@/composables/useTabGroups';

  defineOptions({ name: 'ImportDialog' });

  type Phase = 'idle' | 'importing' | 'success' | 'error';

  const { list: categories } = useCategories();
  const { allGroups } = useTabGroups();
  const {
    importDialogOpen,
    importDialogCategoryId,
    importDialogGroupId,
    importDialogMode,
    importFromParsed,
  } = useExportImport();

  const phase = ref<Phase>('idle');
  const inputText = ref('');
  const targetCategoryId = ref('');
  const textareaEl = ref<HTMLTextAreaElement>();
  const errorMessage = ref('');
  const resultGroups = ref(0);
  const resultTabs = ref(0);
  const titleNotes = ref<string[]>([]);
  const isResolvingTitles = ref(false);
  const isApplyingResolvedTitles = ref(false);

  const open = computed({
    get: () => importDialogOpen.value,
    set: (v) => { if (!v) onClose(); },
  });

  const isAppendMode = computed(() => importDialogMode.value === 'append-to-group');
  const currentGroup = computed(() =>
    allGroups.value.find(g => g.id === importDialogGroupId.value) ?? null
  );
  const currentCategoryId = computed(() =>
    isAppendMode.value ? currentGroup.value?.categoryId ?? importDialogCategoryId.value ?? '' : targetCategoryId.value
  );
  const currentCategory = computed(() =>
    categories.value.find(c => c.id === currentCategoryId.value) ?? null
  );
  const currentCategoryName = computed(() =>
    currentCategory.value ? getCategoryDisplayName(currentCategory.value.id, currentCategory.value.name) : '未知分类'
  );
  const currentGroupLabel = computed(() => `${currentCategoryName.value} · ${currentGroup.value ? '当前组' : '未找到目标组'}`);

  const titleText = computed(() => isAppendMode.value ? '导入到当前标签组' : '导入标签组');
  const modeBadgeText = computed(() => isAppendMode.value ? '追加模式' : '新建分组');
  const descriptionText = computed(() =>
    isAppendMode.value
      ? '当前入口会把标签追加到这个标签组，空行会被忽略。'
      : '当前入口会新建标签组，空行会拆分为多个分组。'
  );
  const inputHint = computed(() =>
    isAppendMode.value ? '每行一个链接，标题可省略。# 开头的行为注释。' : '每行一个链接，空行用于分组。# 开头的行为注释。'
  );
  const targetHint = computed(() =>
    isAppendMode.value ? '目标由入口决定，避免导错位置。' : '所有分组都会进入这个分类。'
  );
  const consoleHint = computed(() =>
    isAppendMode.value ? '全部校验通过后才会追加。' : '全部校验通过后才会创建。'
  );
  const placeholderText = computed(() =>
    isAppendMode.value
      ? 'https://google.com | Google\nhttps://github.com\nhttps://example.com'
      : '# 工作 · 2026-05-31\nhttps://google.com | Google\nhttps://github.com\n\n# 个人\nhttps://example.com | Example'
  );
  const primaryText = computed(() => isAppendMode.value ? '追加到当前组' : '确认导入');

  const parseResult = computed(() => {
    const text = inputText.value.trim();
    if (!text) return { groups: [], errors: [], warnings: [] };
    return parseImportText(text, importDialogMode.value as ImportMode);
  });

  const parseErrors = computed(() => parseResult.value.errors);
  const parseWarnings = computed(() => parseResult.value.warnings);
  const parseGroups = computed(() => parseResult.value.groups);
  const hasResult = computed(() => inputText.value.trim().length > 0);
  const totalTabs = computed(() => parseGroups.value.reduce((sum, g) => sum + g.tabs.length, 0));
  const canImport = computed(() =>
    parseErrors.value.length === 0 &&
    totalTabs.value > 0 &&
    Boolean(currentCategoryId.value) &&
    (!isAppendMode.value || Boolean(currentGroup.value))
  );
  const canResolveTitles = computed(() =>
    parseErrors.value.length === 0 &&
    parseGroups.value.some(g => g.tabs.some(t => t.titleSource === 'domain'))
  );
  const previewText = computed(() => {
    if (isAppendMode.value) return `将追加 ${totalTabs.value} 个标签到当前组`;
    return `将创建 ${parseGroups.value.length} 个标签组，共 ${totalTabs.value} 个标签`;
  });
  const successText = computed(() => {
    if (isAppendMode.value) return `已追加 ${resultTabs.value} 个标签到当前组`;
    return `已创建 ${resultGroups.value} 个标签组，共 ${resultTabs.value} 个标签`;
  });
  const visibleNotes = computed(() => {
    const notes = [
      ...parseWarnings.value.map(w => `第 ${w.line} 行：${w.reason}`),
      ...titleNotes.value,
    ];
    return notes.slice(0, 4);
  });
  const consoleState = computed(() => {
    if (phase.value === 'success') return 'ok';
    if (phase.value === 'error' || parseErrors.value.length > 0) return 'bad';
    if (hasResult.value && totalTabs.value > 0) return 'ok';
    return 'idle';
  });

  function resetState() {
    phase.value = 'idle';
    inputText.value = '';
    errorMessage.value = '';
    resultGroups.value = 0;
    resultTabs.value = 0;
    titleNotes.value = [];
    isResolvingTitles.value = false;

    const presetId = importDialogCategoryId.value;
    const exists = presetId && categories.value.some(c => c.id === presetId);
    const defaultCategory = categories.value.find(c => c.id === 'uncategorized');
    targetCategoryId.value = exists ? presetId! : defaultCategory?.id ?? categories.value[0]?.id ?? '';
  }

  function onClose() {
    importDialogOpen.value = false;
  }

  watch(importDialogOpen, (val) => {
    if (val) {
      resetState();
      nextTick(() => textareaEl.value?.focus());
    }
  });

  watch(inputText, () => {
    if (isApplyingResolvedTitles.value) return;
    phase.value = 'idle';
    titleNotes.value = [];
  });

  async function onResolveTitles() {
    if (!canResolveTitles.value || isResolvingTitles.value) return;
    isResolvingTitles.value = true;
    const lines = inputText.value.split('\n');
    const notes: string[] = [];

    for (const group of parseGroups.value) {
      for (const tab of group.tabs) {
        if (tab.titleSource !== 'domain' || !tab.line) continue;
        const result = await resolveImportTitle(tab.url);
        if (result.ok) {
          lines[tab.line - 1] = `${tab.url} | ${result.title}`;
          notes.push(`第 ${tab.line} 行：已补全标题`);
        } else {
          notes.push(`第 ${tab.line} 行：${result.reason ?? '无法获取标题'}，继续使用域名`);
        }
      }
    }

    isApplyingResolvedTitles.value = true;
    inputText.value = lines.join('\n');
    titleNotes.value = notes;
    await nextTick();
    isApplyingResolvedTitles.value = false;
    isResolvingTitles.value = false;
  }

  async function onImport() {
    if (!canImport.value) return;
    phase.value = 'importing';
    try {
      const { groupCount, tabCount } = await importFromParsed(
        parseGroups.value,
        currentCategoryId.value,
        importDialogGroupId.value ?? undefined,
      );
      resultGroups.value = groupCount;
      resultTabs.value = tabCount;
      phase.value = 'success';
    } catch (e) {
      errorMessage.value = isAppendMode.value ? '追加到当前组失败，请重试' : '写入数据库失败，请重试';
      phase.value = 'error';
      console.error('Import failed:', e);
    }
  }
</script>

<style lang="scss" scoped>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.36);
    z-index: 10010;
  }

  .content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(920px, 94vw);
    max-height: 86vh;
    overflow: auto;
    background: #fff;
    border: 1px solid #edf0f3;
    border-radius: 16px;
    padding: 26px;
    box-shadow: 0 18px 56px rgba(15, 23, 42, 0.18);
    z-index: 10011;
    outline: none;
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 18px;
  }

  .title {
    margin: 0 0 6px;
    font-size: 18px;
    font-weight: 750;
    color: #1a202c;
  }

  .desc {
    margin: 0;
    font-size: 13px;
    line-height: 1.6;
    color: #718096;
  }

  .modeBadge {
    flex: none;
    padding: 6px 10px;
    border-radius: 999px;
    background: #f2f6ff;
    color: #1372fd;
    font-size: 12px;
    font-weight: 650;
  }

  .panelGrid {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(260px, 0.75fr);
    gap: 16px;
  }

  .panel,
  .console {
    border: 1px solid #edf0f3;
    border-radius: 12px;
    background: #fbfcfe;
  }

  .panel {
    padding: 16px;
  }

  .panelHead {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 14px;

    &.compact {
      margin-bottom: 0;
    }

    h3 {
      margin: 0 0 3px;
      color: #1a202c;
      font-size: 14px;
      font-weight: 700;
    }

    p {
      margin: 0;
      color: #718096;
      font-size: 12px;
      line-height: 1.5;
    }
  }

  .step {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #1372fd;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
  }

  .textarea {
    width: 100%;
    min-height: 220px;
    padding: 12px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 13px;
    font-family: "SF Mono", "Cascadia Code", "Fira Code", monospace;
    color: #1a202c;
    background: #fff;
    resize: vertical;
    outline: none;
    line-height: 1.7;

    &::placeholder {
      color: #a0a8b8;
    }

    &:focus {
      border-color: #1372fd;
      box-shadow: 0 0 0 3px rgba(19, 114, 253, 0.1);
    }
  }

  .targetBox,
  .selectField {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #fff;
  }

  .targetLabel,
  .selectField span {
    color: #718096;
    font-size: 12px;
  }

  .targetBox strong {
    color: #1a202c;
    font-size: 14px;
  }

  .selectWrap {
    position: relative;
  }

  .catSelect {
    width: 100%;
    height: 36px;
    padding: 0 38px 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    color: #1a202c;
    background: #fff;
    font-size: 13px;
    appearance: none;
    outline: none;
    cursor: pointer;

    &:focus {
      border-color: #1372fd;
      box-shadow: 0 0 0 3px rgba(19, 114, 253, 0.1);
    }
  }

  .selectIcon {
    position: absolute;
    top: 50%;
    right: 14px;
    transform: translateY(-50%);
    color: #a0a8b8;
    pointer-events: none;
  }

  .console {
    margin-top: 14px;
    padding: 16px;
  }

  .consoleHead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  .consoleBody {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    min-height: 48px;
    max-height: min(178px, 24vh);
    overflow: auto;
    padding: 12px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #fff;
    color: #718096;
    font-size: 13px;
    line-height: 1.55;
    scrollbar-width: thin;

    &.ok {
      border-color: #bfe7d0;
      background: #f3fbf6;
      color: #15803d;
    }

    &.bad {
      border-color: #fecaca;
      background: #fff7f7;
      color: #dc2626;
    }

    .icon {
      margin-top: 3px;
    }
  }

  .messageStack {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .muted {
    color: #718096;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 18px;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 16px;
    border: 0;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, opacity 0.15s;

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  .btnPrimary {
    background: #1372fd;
    color: #fff;

    &:hover:not(:disabled) {
      background: #0d5edb;
    }
  }

  .btnCancel,
  .btnGhost {
    background: #f1f5f9;
    color: #4a5568;

    &:hover:not(:disabled) {
      background: #e2e8f0;
    }
  }

  .btnGhost {
    flex: none;
    background: #fff;
    border: 1px solid #e2e8f0;
  }

  .spin {
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 720px) {
    .panelGrid {
      grid-template-columns: 1fr;
    }

    .consoleHead,
    .header {
      flex-direction: column;
      align-items: stretch;
    }
  }
</style>
