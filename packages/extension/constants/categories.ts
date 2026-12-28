import { Briefcase, FolderOpen, GraduationCap, Layers, User } from '@lucide/vue'

export const CATEGORY_ICONS: Record<string, typeof Layers> = {
  all: Layers,
  default: FolderOpen,
  work: Briefcase,
  personal: User,
  study: GraduationCap,
}

// 收纳箱的固定 ID，供首次建库和后台收纳共用。
export const INBOX_CATEGORY_ID = 'uncategorized'

// 数据库只保存色号。color1 至 color7 沿用旧版侧栏的色值，不随展示顺序重排。
export const WORKSPACE_COLORS = {
  color1: '#B0C6FF',
  color2: '#FFDAE6',
  color3: '#C3F3E1',
  color4: '#FDEADB',
  color5: '#E3E1FF',
  color6: '#D6EEFF',
  color7: '#E2E2E9',
  color8: '#FFBDBD',
  color9: '#FFC99E',
  color10: '#FFE79A',
  color11: '#E1EF9E',
  color12: '#B5E6AE',
  color13: '#8FDFD4',
  color14: '#99D9F5',
  color15: '#C8ADFA',
  color16: '#F6AFD3',
  color17: '#E6C9B6',
  color18: '#B9C6D6',
} as const

export type WorkspaceColor = keyof typeof WORKSPACE_COLORS

// 选色时按色相展示，第二行放较浅的颜色与中性色。
export const WORKSPACE_COLOR_ORDER = [
  'color8', 'color9', 'color10', 'color11', 'color12', 'color13', 'color14', 'color1', 'color15',
  'color16', 'color2', 'color4', 'color17', 'color3', 'color6', 'color5', 'color18', 'color7',
] as const satisfies readonly WorkspaceColor[]

// 兼容旧数据中缺失或无法识别的色号，沿用原侧栏的灰色回退。
export function getWorkspaceColor(id?: string): string {
  return id && Object.hasOwn(WORKSPACE_COLORS, id)
    ? WORKSPACE_COLORS[id as WorkspaceColor]
    : WORKSPACE_COLORS.color7
}

// 内置空间 ID 对应的初始色板编号，V3 迁移也依赖此映射。
export const BUILTIN_COLORS = {
  [INBOX_CATEGORY_ID]: 'color7',
  work: 'color1',
  personal: 'color2',
  study: 'color3',
} as const satisfies Record<string, WorkspaceColor>
