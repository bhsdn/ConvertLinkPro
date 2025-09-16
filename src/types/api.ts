import type { ApiResponse, PaginatedResponse, PaginationParams, SortParams } from './common'
import type {
  Project,
  ProjectStats,
  CreateProjectDto,
  UpdateProjectDto,
  SubProject,
  SubProjectStats,
  CreateSubProjectDto,
  UpdateSubProjectDto,
  ContentType,
  CreateContentTypeDto,
  UpdateContentTypeDto,
  SubProjectContent,
  CreateSubProjectContentDto,
  UpdateSubProjectContentDto,
  TextCommand,
  CreateTextCommandDto,
  UpdateTextCommandDto
} from './business'

// API请求参数类型
export interface ProjectListParams extends PaginationParams {
  name?: string
}

export interface SubProjectListParams extends PaginationParams {
  project_id?: number
  name?: string
}

export interface ContentListParams extends PaginationParams {
  sub_project_id?: number
  content_type_id?: number
  expired_only?: boolean
}

export interface TextCommandListParams extends PaginationParams {
  sub_project_id?: number
  expired_only?: boolean
}

// API响应类型
export interface ProjectListResponse extends ApiResponse {
  data: PaginatedResponse<ProjectStats>
}

export interface ProjectDetailResponse extends ApiResponse {
  data: ProjectStats
}

export interface SubProjectListResponse extends ApiResponse {
  data: PaginatedResponse<SubProjectStats>
}

export interface SubProjectDetailResponse extends ApiResponse {
  data: SubProjectStats
}

export interface ContentTypeListResponse extends ApiResponse {
  data: ContentType[]
}

export interface ContentListResponse extends ApiResponse {
  data: PaginatedResponse<SubProjectContent>
}

export interface TextCommandListResponse extends ApiResponse {
  data: PaginatedResponse<TextCommand>
}

// API函数类型
export interface ProjectsApi {
  getAll: (params?: ProjectListParams) => Promise<ProjectListResponse>
  getById: (id: number) => Promise<ProjectDetailResponse>
  create: (data: CreateProjectDto) => Promise<ApiResponse<Project>>
  update: (id: number, data: UpdateProjectDto) => Promise<ApiResponse<Project>>
  delete: (id: number) => Promise<ApiResponse>
}

export interface SubProjectsApi {
  getAll: (params?: SubProjectListParams) => Promise<SubProjectListResponse>
  getById: (id: number) => Promise<SubProjectDetailResponse>
  getByProjectId: (projectId: number) => Promise<SubProjectListResponse>
  create: (data: CreateSubProjectDto) => Promise<ApiResponse<SubProject>>
  update: (id: number, data: UpdateSubProjectDto) => Promise<ApiResponse<SubProject>>
  delete: (id: number) => Promise<ApiResponse>
  updateSortOrder: (id: number, sortOrder: number) => Promise<ApiResponse>
}

export interface ContentTypesApi {
  getAll: () => Promise<ContentTypeListResponse>
  getById: (id: number) => Promise<ApiResponse<ContentType>>
  create: (data: CreateContentTypeDto) => Promise<ApiResponse<ContentType>>
  update: (id: number, data: UpdateContentTypeDto) => Promise<ApiResponse<ContentType>>
  delete: (id: number) => Promise<ApiResponse>
}

export interface ContentsApi {
  getAll: (params?: ContentListParams) => Promise<ContentListResponse>
  getById: (id: number) => Promise<ApiResponse<SubProjectContent>>
  getBySubProjectId: (subProjectId: number) => Promise<ContentListResponse>
  create: (data: CreateSubProjectContentDto) => Promise<ApiResponse<SubProjectContent>>
  update: (id: number, data: UpdateSubProjectContentDto) => Promise<ApiResponse<SubProjectContent>>
  delete: (id: number) => Promise<ApiResponse>
}

export interface TextCommandsApi {
  getAll: (params?: TextCommandListParams) => Promise<TextCommandListResponse>
  getById: (id: number) => Promise<ApiResponse<TextCommand>>
  getBySubProjectId: (subProjectId: number) => Promise<TextCommandListResponse>
  create: (data: CreateTextCommandDto) => Promise<ApiResponse<TextCommand>>
  update: (id: number, data: UpdateTextCommandDto) => Promise<ApiResponse<TextCommand>>
  delete: (id: number) => Promise<ApiResponse>
  batchDelete: (ids: number[]) => Promise<ApiResponse>
}

// HTTP方法类型
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

// API配置类型
export interface ApiConfig {
  baseURL: string
  timeout?: number
  headers?: Record<string, string>
}