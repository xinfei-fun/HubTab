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
          <!-- 步骤1：粘贴数据 -->
          <section class="panel inputPanel">
            <div class="panelHead">
              <span class="step">1</span>
              <div>
                <h3>{{ t('import.pasteData') }}</h3>
                <p>{{ inputHint }}</p>
              </div>
            </div>
            <textarea id="k_textarea" ref="textareaEl" v-model="inputText" class="textarea" rows="5"
              :placeholder="placeholderText" @input="onUserInput" />
          </section>

          <!-- 步骤2：导入目标 -->
          <section class="panel targetPanel">
            <div class="panelHead">
              <span class="step">2</span>
              <div>
                <h3>{{ t('import.target') }}</h3>
                <p>{{ targetHint }}</p>
              </div>
            </div>

            <div v-if="isAppendMode" class="targetBox">
              <span class="targetLabel">{{ t('import.currentGroup') }}</span>
              <strong>{{ currentGroupLabel }}</strong>
            </div>
            <label v-else class="selectField">
              <span>{{ t('import.selectCategory') }}</span>
              <div class="selectWrap">
                <select v-model="targetCategoryId" class="catSelect">
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ getCategoryDisplayName(cat) }}
                  </option>
                </select>
                <ChevronDown :size="16" class="selectIcon" />
              </div>
            </label>
          </section>
        </div>

        <!-- 步骤3：校验与结果控制台 -->
        <section class="console">
          <div class="consoleHead">
            <div class="panelHead compact">
              <span class="step">3</span>
              <div>
                <h3>{{ t('import.validateResult') }}</h3>
                <p>{{ consoleHint }}</p>
              </div>
            </div>
            <button class="btn btnGhost" :disabled="!canResolveTitles || isResolvingTitles || phase === 'importing'"
              @click="onResolveTitles">
              <Wand2 :size="14" />
              {{ isResolvingTitles ? t('import.resolving') : t('import.resolveTitles') }}
            </button>
          </div>

          <!--
            控制台状态由 phase 和 parseErrors 共同决定优先级：
              success  → 绿色 + 导入结果
              error    → 红色 + 错误信息
              校验错误  → 红色 + 错误列表
              有数据    → 绿色 + 预览信息
              无数据    → 灰色 + 等待提示
          -->
          <div class="consoleBody" :class="[consoleState, { successPulse: consolePulse }]">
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
                  Line {{ err.line }}: {{ err.reason }}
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
              <span>{{ t('import.waitPaste') }}</span>
            </template>
          </div>
        </section>

        <div class="actions">
          <button class="btn btnCancel" @click="onClose">{{ t('import.cancel') }}</button>
          <!--
            按钮三态：
              导入中   → spinner + "导入中" + 禁用
              导入成功 → 绿色 + check 图标 + "导入成功" + 禁用（1.5秒后恢复）
              正常态   → 蓝色 + primaryText
          -->
          <button
            class="btn"
            :class="buttonSuccess ? 'btnSuccess' : 'btnPrimary'"
            :disabled="!canImport || phase === 'importing' || buttonSuccess"
            @click="onImport"
          >
            <LoaderCircle v-if="phase === 'importing'" :size="14" class="spin" />
            <CheckCircle2 v-else-if="buttonSuccess" :size="14" />
            <template v-if="phase === 'importing'">{{ t('import.importing') }}</template>
            <template v-else-if="buttonSuccess">{{ t('import.importSuccess') }}</template>
            <template v-else>{{ primaryText }}</template>
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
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

// ============================================================
// 阶段状态机
// ============================================================
// idle      — 初始 / 用户输入中
// importing — 正在写入 IndexedDB（按钮 spinner + 禁用）
// success   — 导入完成（控制台绿色 + 按钮变绿 + 脉冲动画）
// error     — 导入失败（控制台红色 + 错误信息）
// ============================================================
type Phase = 'idle' | 'importing' | 'success' | 'error';

const { t } = useI18n();
const { list: categories, defaultCategoryId } = useCategories();
const { allGroups } = useTabGroups();
const {
  importDialogOpen,
  importDialogCategoryId,
  importDialogGroupId,
  importDialogMode,
  importFromParsed,
} = useExportImport();

// -------- 核心状态 --------
const phase = ref<Phase>('idle');
const inputText = ref('');
const targetCategoryId = ref('');
const textareaEl = ref<HTMLTextAreaElement>();
const errorMessage = ref('');

// -------- 导入结果（成功后填充） --------
const resultGroups = ref(0);
const resultTabs = ref(0);

// -------- 标题补全 --------
const titleNotes = ref<string[]>([]);
const isResolvingTitles = ref(false);

// -------- 成功反馈状态 --------
// buttonSuccess: 按钮变绿色 + check 图标
// consolePulse:  控制台绿色脉冲动画
const buttonSuccess = ref(false);
const consolePulse = ref(false);

// ============================================================
// Dialog open 双向绑定
// ============================================================
const open = computed({
  get: () => importDialogOpen.value,
  set: (v) => { if (!v) onClose(); },
});

// ============================================================
// 模式相关 computed
// ============================================================
const isAppendMode = computed(() => importDialogMode.value === 'append-to-group');

const currentGroup = computed(() =>
  allGroups.value.find(g => g.id === importDialogGroupId.value) ?? null
);

// 当前目标分类 ID：追加模式用目标组的分类，新建模式用下拉选择
const currentCategoryId = computed(() =>
  isAppendMode.value
    ? currentGroup.value?.categoryId ?? importDialogCategoryId.value ?? ''
    : targetCategoryId.value
);

const currentCategory = computed(() =>
  categories.value.find(c => c.id === currentCategoryId.value) ?? null
);

const currentCategoryName = computed(() =>
  currentCategory.value
    ? getCategoryDisplayName(currentCategory.value)
    : t('import.unknownCategory')
);

const currentGroupLabel = computed(() =>
  `${currentCategoryName.value} · ${currentGroup.value ? t('import.currentGroupLabel') : t('import.noGroupFound')}`
);

// ============================================================
// UI 文案 computed
// ============================================================
const titleText = computed(() => isAppendMode.value ? t('import.importToGroup') : t('import.createGroups'));
const modeBadgeText = computed(() => isAppendMode.value ? t('import.appendMode') : t('import.createMode'));
const descriptionText = computed(() =>
  isAppendMode.value
    ? t('import.appendDesc')
    : t('import.createDesc')
);
const inputHint = computed(() =>
  isAppendMode.value
    ? t('import.inputHint')
    : t('import.createInputHint')
);
const targetHint = computed(() =>
  isAppendMode.value ? t('import.appendTargetHint') : t('import.createTargetHint')
);
const consoleHint = computed(() =>
  isAppendMode.value ? t('import.appendValidateHint') : t('import.createValidateHint')
);
const placeholderText = computed(() =>
  isAppendMode.value
    ? 'https://google.com | Google\nhttps://github.com\nhttps://example.com'
    : '# Work · 2026-05-31\nhttps://google.com | Google\nhttps://github.com\n\n# Personal\nhttps://example.com | Example'
);
const primaryText = computed(() => isAppendMode.value ? t('import.appendToGroup') : t('import.confirmImport'));

// ============================================================
// 解析结果 computed（实时解析用户输入）
// ============================================================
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

// 是否可以导入：无错误 + 有数据 + 已选分类 + (追加模式需有目标组)
const canImport = computed(() =>
  parseErrors.value.length === 0 &&
  totalTabs.value > 0 &&
  Boolean(currentCategory.value) &&
  (!isAppendMode.value || Boolean(currentGroup.value))
);

// 是否可以补全标题：无错误 + 存在使用域名回落标题的标签
const canResolveTitles = computed(() =>
  parseErrors.value.length === 0 &&
  parseGroups.value.some(g => g.tabs.some(t => t.titleSource === 'domain'))
);

const previewText = computed(() => {
  if (isAppendMode.value) return t('import.previewAppend', { count: totalTabs.value });
  return t('import.previewCreate', { groups: parseGroups.value.length, tabs: totalTabs.value });
});

const successText = computed(() => {
  if (isAppendMode.value) return t('import.successAppend', { count: resultTabs.value });
  return t('import.successCreate', { groups: resultGroups.value, tabs: resultTabs.value });
});

const visibleNotes = computed(() => {
  const notes = [
    ...parseWarnings.value.map(w => `Line ${w.line}: ${w.reason}`),
    ...titleNotes.value,
  ];
  return notes.slice(0, 4);
});

// 控制台样式状态：ok（绿色）/ bad（红色）/ idle（灰色）
const consoleState = computed(() => {
  if (phase.value === 'success') return 'ok';
  if (phase.value === 'error' || parseErrors.value.length > 0) return 'bad';
  if (hasResult.value && totalTabs.value > 0) return 'ok';
  return 'idle';
});

// ============================================================
// 状态重置
// ============================================================

/** 打开弹窗时调用：清空所有状态，聚焦输入框 */
function resetState() {
  phase.value = 'idle';
  inputText.value = '';
  errorMessage.value = '';
  resultGroups.value = 0;
  resultTabs.value = 0;
  titleNotes.value = [];
  isResolvingTitles.value = false;
  buttonSuccess.value = false;
  consolePulse.value = false;

  targetCategoryId.value = '';
  initTarget();
}

function initTarget() {
  // 列表和默认空间可能先后加载。保留入口指定的目标及用户已做的选择。
  if (!importDialogOpen.value || isAppendMode.value || targetCategoryId.value) return;
  const preset = categories.value.find(c => c.id === importDialogCategoryId.value);
  const fallback = categories.value.find(c => c.id === defaultCategoryId.value);
  targetCategoryId.value = preset?.id ?? fallback?.id ?? '';
}

watch([categories, defaultCategoryId], initTarget);

function onClose() {
  importDialogOpen.value = false;
}

// ============================================================
// Watchers
// ============================================================

/** 弹窗打开时重置状态 */
watch(importDialogOpen, (val) => {
  if (val) {
    resetState();
    nextTick(() => textareaEl.value?.focus());
  }
});

/**
 * 用户手动输入时重置状态（仅在成功/错误后需要重置）
 * 导入进行中（importing）不处理，避免干扰异步流程
 */
function onUserInput() {
  if (phase.value === 'importing') return;
  if (phase.value === 'success' || phase.value === 'error') {
    phase.value = 'idle';
    titleNotes.value = [];
    buttonSuccess.value = false;
    consolePulse.value = false;
  }
}

// ============================================================
// 操作
// ============================================================

/** 自动补全标题：对使用域名回落标题的标签，通过 Worker 拉取真实标题 */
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
        notes.push(`Line ${tab.line}: ${t('import.titleResolved')}`);
      } else {
        notes.push(`Line ${tab.line}: ${result.reason ?? t('import.titleFailed')}${t('import.titleResolveFailed')}`);
      }
    }
  }

  inputText.value = lines.join('\n');
  titleNotes.value = notes;
  isResolvingTitles.value = false;
}

/**
 * 确认导入
 *
 * 执行流程：
 * 1. phase → 'importing'，按钮显示 spinner
 * 2. 写入 IndexedDB（并行等待至少 600ms 让 loading 可见）
 * 3. 清空输入框 → 保存结果 → 设置 success 状态（无 watcher 干扰）
 * 4. 1.5 秒后按钮恢复，用户可继续导入
 */
async function onImport() {
  if (!canImport.value) return;

  phase.value = 'importing';
  try {
    const [{ groupCount, tabCount }] = await Promise.all([
      importFromParsed(
        parseGroups.value,
        currentCategoryId.value,
        importDialogGroupId.value ?? undefined,
      ),
      new Promise(r => setTimeout(r, 600)),
    ]);

    resultGroups.value = groupCount;
    resultTabs.value = tabCount;
    inputText.value = '';
    phase.value = 'success';
    buttonSuccess.value = true;
    consolePulse.value = true;

    setTimeout(() => {
      buttonSuccess.value = false;
      consolePulse.value = false;
    }, 1500);
  } catch (e) {
    errorMessage.value = isAppendMode.value ? t('import.appendFailed') : t('import.writeFailed');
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
    border: 1px solid #1e293b;
    border-radius: 10px;
    font-size: 13px;
    font-family: "SF Mono", "Cascadia Code", "Fira Code", monospace;
    color: #e2e8f0;
    background: #0f172a;
    resize: vertical;
    outline: none;
    line-height: 1.7;
    white-space: pre;
    overflow-x: auto;
    overflow-y: auto;

    &::placeholder {
      color: #64748b;
    }

    &:focus {
      border-color: #1372fd;
      box-shadow: 0 0 0 3px rgba(19, 114, 253, 0.2);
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

  .btnSuccess {
    background: #16a34a;
    color: #fff;
    cursor: default;
    pointer-events: none;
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

  .successPulse {
    animation: pulseGreen 0.5s ease-out;
  }

  @keyframes pulseGreen {
    0% {
      box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.5);
    }
    100% {
      box-shadow: 0 0 0 12px rgba(22, 163, 74, 0);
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
