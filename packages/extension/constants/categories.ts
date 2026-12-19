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

// 内置空间 ID 对应的初始色板编号，V3 迁移也依赖此映射。实际色值由 Sass 定义。
export const BUILTIN_COLORS = {
  [INBOX_CATEGORY_ID]: 'color7',
  work: 'color1',
  personal: 'color2',
  study: 'color3',
} as const
