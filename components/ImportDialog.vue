<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="content">
        <template v-if="phase === 'idle'">
          <DialogTitle class="title">导入标签</DialogTitle>
          <DialogDescription class="desc">
            粘贴文本，每行格式为<br />
            <code>https://example.com | 标题</code><br />
            空行分隔不同分组
          </DialogDescription>

          <textarea
            ref="textareaEl"
            v-model="inputText"
            class="textarea"
            rows="10"
            placeholder="https://google.com | Google&#10;https://github.com | GitHub&#10;&#10;https://example.com | Example"
          />

          <div class="catRow">
            <label class="catLabel">导入到</label>
            <select v-model="targetCategoryId" class="catSelect">
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                {{ getCategoryDisplayName(cat.id, cat.name) }}
              </option>
            </select>
          </div>

          <div v-if="hasResult" class="result">
            <div v-if="parseErrors.length > 0" class="errors">
              <div v-for="err in parseErrors" :key="err.line" class="errRow">
                第 {{ err.line }} 行：{{ err.reason }}
              </div>
            </div>
            <div v-else-if="parseGroups.length > 0" class="stats">
              识别到 {{ parseGroups.length }} 个分组、{{ totalTabs }} 个标签
            </div>
            <div v-else class="stats empty">
              请输入有效的标签数据
            </div>
          </div>

          <div class="actions">
            <DialogClose class="btn btnCancel" @click="onClose">取消</DialogClose>
            <button class="btn btnPrimary" :disabled="!canImport" @click="onImport">
              确认导入
            </button>
          </div>
        </template>

        <template v-else-if="phase === 'success'">
          <DialogTitle class="title success">导入完成</DialogTitle>
          <DialogDescription class="desc">
            成功导入 {{ resultGroups }} 个分组、共 {{ resultTabs }} 个标签
          </DialogDescription>
          <div class="actions">
            <DialogClose class="btn btnPrimary" @click="onClose">关闭</DialogClose>
          </div>
        </template>

        <template v-else-if="phase === 'error'">
          <DialogTitle class="title danger">导入失败</DialogTitle>
          <DialogDescription class="desc">
            {{ errorMessage }}
          </DialogDescription>
          <div class="actions">
            <button class="btn btnCancel" @click="phase = 'idle'">重试</button>
            <DialogClose class="btn btnCancel" @click="onClose">关闭</DialogClose>
          </div>
        </template>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';
import { useCategories } from '@/composables/useCategories';
import { useExportImport, parseImportText } from '@/composables/useExportImport';
import { getCategoryDisplayName } from '@/composables/useI18n';

defineOptions({ name: 'ImportDialog' });

type Phase = 'idle' | 'importing' | 'success' | 'error';

const { list: categories } = useCategories();
const {
  importDialogOpen,
  importDialogCategoryId,
  importFromParsed,
} = useExportImport();

const phase = ref<Phase>('idle');
const inputText = ref('');
const targetCategoryId = ref('');
const textareaEl = ref<HTMLTextAreaElement>();
const errorMessage = ref('');
const resultGroups = ref(0);
const resultTabs = ref(0);

const open = computed({
  get: () => importDialogOpen.value,
  set: (v) => { if (!v) onClose(); },
});

function resetState() {
  phase.value = 'idle';
  inputText.value = '';
  errorMessage.value = '';
  resultGroups.value = 0;
  resultTabs.value = 0;

  const presetId = importDialogCategoryId.value;
  const exists = presetId && categories.value.some(c => c.id === presetId);
  if (exists) {
    targetCategoryId.value = presetId!;
  } else {
    targetCategoryId.value = categories.value[0]?.id ?? '';
  }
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

const parseResult = computed(() => {
  const text = inputText.value.trim();
  if (!text) return { groups: [], errors: [] };
  return parseImportText(text);
});

const parseErrors = computed(() => parseResult.value.errors);
const parseGroups = computed(() => parseResult.value.groups);
const hasResult = computed(() => inputText.value.trim().length > 0);
const totalTabs = computed(() => parseGroups.value.reduce((sum, g) => sum + g.tabs.length, 0));
const canImport = computed(() => parseErrors.value.length === 0 && parseGroups.value.length > 0);

async function onImport() {
  if (!canImport.value) return;
  phase.value = 'importing';
  try {
    const { groupCount, tabCount } = await importFromParsed(parseGroups.value, targetCategoryId.value);
    resultGroups.value = groupCount;
    resultTabs.value = tabCount;
    phase.value = 'success';
  } catch (e) {
    errorMessage.value = '写入数据库失败，请重试';
    phase.value = 'error';
    console.error('Import failed:', e);
  }
}
</script>

<style lang="scss" scoped>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 10010;
  }

  .content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 480px;
    max-width: 90vw;
    background: #fff;
    border-radius: 14px;
    padding: 28px 28px 20px;
    box-shadow: 0 8px 36px rgba(0, 0, 0, 0.14);
    z-index: 10011;
    outline: none;
  }

  .title {
    font-size: 17px;
    font-weight: 700;
    color: #1a202c;
    margin-bottom: 8px;

    &.success {
      color: #22c55e;
    }

    &.danger {
      color: #ef4444;
    }
  }

  .desc {
    font-size: 13px;
    color: #718096;
    line-height: 1.6;
    margin-bottom: 16px;

    code {
      font-size: 12px;
      background: #f1f5f9;
      padding: 1px 6px;
      border-radius: 4px;
      color: #1372FD;
      white-space: nowrap;
    }
  }

  .textarea {
    width: 100%;
    min-height: 200px;
    padding: 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 13px;
    font-family: "SF Mono", "Cascadia Code", "Fira Code", monospace;
    color: #1a202c;
    background: #f8fafb;
    resize: vertical;
    outline: none;
    line-height: 1.7;

    &::placeholder {
      color: #a0a8b8;
    }

    &:focus {
      border-color: #1372FD;
      box-shadow: 0 0 0 2px rgba(19, 114, 253, 0.1);
    }
  }

  .catRow {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;

    .catLabel {
      font-size: 13px;
      color: #4a5568;
      flex: none;
    }

    .catSelect {
      flex: 1;
      height: 34px;
      padding: 0 10px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 13px;
      color: #1a202c;
      background: #fff;
      outline: none;
      cursor: pointer;

      &:focus {
        border-color: #1372FD;
        box-shadow: 0 0 0 2px rgba(19, 114, 253, 0.1);
      }
    }
  }

  .result {
    margin-top: 12px;
    padding: 10px 14px;
    border-radius: 8px;
  }

  .stats {
    font-size: 13px;
    color: #22c55e;
    font-weight: 500;

    &.empty {
      color: #a0a8b8;
    }
  }

  .errors {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .errRow {
    font-size: 12px;
    color: #ef4444;
    line-height: 1.5;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 20px;
  }

  .btn {
    height: 36px;
    padding: 0 20px;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }

  .btnPrimary {
    background: #1372FD;
    color: #fff;

    &:hover:not(:disabled) {
      background: #0d5edb;
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
  }

  .btnCancel {
    background: #f1f5f9;
    color: #4a5568;

    &:hover {
      background: #e2e8f0;
    }
  }
</style>
