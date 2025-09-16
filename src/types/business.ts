import type { BaseEntity } from './common'

// 项目相关类型
export interface Project extends BaseEntity {
  name: string
  description?: string
}

export interface ProjectStats extends Project {
  sub_project_count: number
  total_contents: number
  expired_contents: number
}

export interface CreateProjectDto {
  name: string
  description?: string
}

export interface UpdateProjectDto {
  name?: string
  description?: string
}

// 子项目相关类型
export interface SubProject extends BaseEntity {
  project_id: number
  name: string
  description?: string
  sort_order: number
}

export interface SubProjectStats extends SubProject {
  content_count: number
  text_command_count: number
  expired_count: number
}

export interface CreateSubProjectDto {
  project_id: number
  name: string
  description?: string
  sort_order?: number
}

export interface UpdateSubProjectDto {
  name?: string
  description?: string
  sort_order?: number
}

// 内容类型相关类型
export interface ContentType extends BaseEntity {
  name: string
  field_type: 'text' | 'url' | 'image' | 'date' | 'number'
  has_expiry: boolean
  is_system: boolean
  description?: string
}

export interface CreateContentTypeDto {
  name: string
  field_type: 'text' | 'url' | 'image' | 'date' | 'number'
  has_expiry: boolean
  description?: string
}

export interface UpdateContentTypeDto {
  name?: string
  field_type?: 'text' | 'url' | 'image' | 'date' | 'number'
  has_expiry?: boolean
  description?: string
}

// 子项目内容相关类型
export interface SubProjectContent extends BaseEntity {
  sub_project_id: number
  content_type_id: number
  content_value?: string
  expiry_days?: number
  expiry_date?: string
  content_type?: ContentType // 关联的内容类型信息
}

export interface CreateSubProjectContentDto {
  sub_project_id: number
  content_type_id: number
  content_value?: string
  expiry_days?: number
}

export interface UpdateSubProjectContentDto {
  content_value?: string
  expiry_days?: number
}

// 文字口令相关类型
export interface TextCommand extends BaseEntity {
  sub_project_id: number
  command_text: string
  expiry_days: number
  expiry_date: string
}

export interface CreateTextCommandDto {
  sub_project_id: number
  command_text: string
  expiry_days: number
}

export interface UpdateTextCommandDto {
  command_text?: string
  expiry_days?: number
}

// 时效性状态类型
export type ExpiryStatus = 'normal' | 'caution' | 'warning' | 'expired'

export interface ExpiryStatusInfo {
  status: ExpiryStatus
  text: string
  color: string
  daysRemaining: number
}

// 内容管理相关类型
export interface ContentWithExpiry {
  id: number
  type: 'content' | 'text_command'
  title: string
  value: string
  expiry_date?: string
  expiry_status?: ExpiryStatusInfo
  content_type?: ContentType
}