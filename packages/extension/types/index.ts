export interface TabGroup {
  id: string
  categoryId: string
  isFavorite: boolean
  sourceBrowser: string | null
  tabOrder: string[]
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface Tab {
  id: string
  groupId: string
  categoryId: string
  title: string
  url: string
  domain: string
  favicon: string
  sortOrder: number
  browserGroupId: number
  browserGroupTitle: string | null
  browserGroupColor: string | null
  browserGroupCollapsed: boolean | null
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export type SavedLink = Pick<Tab, 'url' | 'title' | 'domain' | 'favicon'>

export interface FavoriteLink extends SavedLink {
  savedAt: number
}

export interface Category {
  id: string
  /** 用户自定义名称，空字符串表示使用内置翻译 */
  name: string
  nameKey?: string
  icon: string
  /** 空间标识色号，实际色值见 constants/categories.ts 的 WORKSPACE_COLORS */
  color: string
  sortOrder: number
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface PendingChange {
  id: string
  entityType: 'tabGroup' | 'tab' | 'category'
  entityId: string
  operation: 'create' | 'update' | 'delete'
  payload: unknown
  createdAt: number
  retryCount: number
}

export interface OgData {
  title: string
  description: string
  image: string
  siteName: string
}

export interface ParsedTab {
  title: string
  url: string
  favicon: string
  domain: string
  line?: number
  titleSource?: 'input' | 'domain'
}

export interface ParsedGroup {
  tabs: ParsedTab[]
}

export interface ParseError {
  line: number
  text: string
  reason: string
}

export interface ParseWarning {
  line: number
  text: string
  reason: string
}

export interface ParseResult {
  groups: ParsedGroup[]
  errors: ParseError[]
  warnings: ParseWarning[]
}
