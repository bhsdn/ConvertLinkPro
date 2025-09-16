// 统一API响应格式

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  code?: number
  timestamp?: string
}

// 成功响应
export function successResponse<T>(
  data: T,
  message?: string,
  code: number = 200
): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    code,
    timestamp: new Date().toISOString()
  }
}

// 错误响应
export function errorResponse(
  error: string,
  code: number = 500,
  message?: string
): ApiResponse {
  return {
    success: false,
    error,
    message,
    code,
    timestamp: new Date().toISOString()
  }
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
  message?: string
): ApiResponse<PaginatedResponse<T>> {
  const totalPages = Math.ceil(total / limit)
  
  return successResponse({
    data,
    total,
    page,
    limit,
    totalPages
  }, message)
}

// 常用HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const

// 常用错误信息
export const ERROR_MESSAGES = {
  VALIDATION_ERROR: '请求参数验证失败',
  NOT_FOUND: '请求的资源不存在',
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '禁止访问',
  INTERNAL_ERROR: '服务器内部错误',
  DATABASE_ERROR: '数据库操作失败',
  DUPLICATE_ENTRY: '数据已存在',
  INVALID_REQUEST: '无效的请求'
} as const

// 常用成功信息
export const SUCCESS_MESSAGES = {
  CREATED: '创建成功',
  UPDATED: '更新成功',
  DELETED: '删除成功',
  RETRIEVED: '获取成功'
} as const