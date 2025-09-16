// 通用类型定义
export interface BaseEntity {
  id: number
  created_at: string
  updated_at: string
  is_active: boolean
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  code?: number
}

// 分页相关类型
export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// 排序类型
export interface SortParams {
  field: string
  order: 'asc' | 'desc'
}