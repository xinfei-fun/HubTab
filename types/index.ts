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
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface Category {
  id: string
  name: string
  icon: string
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
