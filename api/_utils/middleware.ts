import type { VercelRequest, VercelResponse } from '@vercel/node'
import { errorResponse, HTTP_STATUS, ERROR_MESSAGES } from './response'

// 错误处理中间件
export function handleError(error: unknown, res: VercelResponse): void {
  console.error('API错误:', error)

  // 验证错误
  if (error && typeof error === 'object' && 'code' in error) {
    const err = error as any
    
    if (err.code === 'VALIDATION_ERRORS') {
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(
          `数据验证失败: ${err.errors.map((e: any) => e.message).join(', ')}`,
          HTTP_STATUS.BAD_REQUEST,
          ERROR_MESSAGES.VALIDATION_ERROR
        )
      )
      return
    }
  }

  // 数据库错误
  if (error && typeof error === 'object' && 'code' in error) {
    const err = error as any
    
    // PostgreSQL错误码
    switch (err.code) {
      case '23505': // 唯一约束违反
        res.status(HTTP_STATUS.CONFLICT).json(
          errorResponse(
            '数据已存在，请检查是否重复',
            HTTP_STATUS.CONFLICT,
            ERROR_MESSAGES.DUPLICATE_ENTRY
          )
        )
        return
        
      case '23503': // 外键约束违反
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          errorResponse(
            '关联数据不存在，请检查相关ID',
            HTTP_STATUS.BAD_REQUEST,
            ERROR_MESSAGES.VALIDATION_ERROR
          )
        )
        return
        
      case '23502': // 非空约束违反
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          errorResponse(
            '必填字段不能为空',
            HTTP_STATUS.BAD_REQUEST,
            ERROR_MESSAGES.VALIDATION_ERROR
          )
        )
        return
    }
  }

  // 默认服务器错误
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
    errorResponse(
      ERROR_MESSAGES.INTERNAL_ERROR,
      HTTP_STATUS.INTERNAL_SERVER_ERROR
    )
  )
}

// 方法验证中间件
export function validateMethod(allowedMethods: string[]) {
  return (req: VercelRequest, res: VercelResponse): boolean => {
    if (!req.method || !allowedMethods.includes(req.method)) {
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(
          `方法 ${req.method} 不被允许。允许的方法: ${allowedMethods.join(', ')}`,
          HTTP_STATUS.BAD_REQUEST
        )
      )
      return false
    }
    return true
  }
}

// CORS处理
export function setCorsHeaders(res: VercelResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Max-Age', '86400')
}

// OPTIONS请求处理
export function handleOptions(req: VercelRequest, res: VercelResponse): boolean {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res)
    res.status(HTTP_STATUS.OK).end()
    return true
  }
  return false
}

// API处理器包装器
export function apiHandler(
  handler: (req: VercelRequest, res: VercelResponse) => Promise<void>,
  allowedMethods: string[] = ['GET', 'POST', 'PUT', 'DELETE']
) {
  return async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    try {
      // 设置CORS头
      setCorsHeaders(res)
      
      // 处理OPTIONS请求
      if (handleOptions(req, res)) {
        return
      }
      
      // 验证HTTP方法
      if (!validateMethod(allowedMethods)(req, res)) {
        return
      }
      
      // 执行实际处理器
      await handler(req, res)
    } catch (error) {
      handleError(error, res)
    }
  }
}

// 认证中间件（预留接口）
export interface AuthContext {
  userId?: number
  isAuthenticated: boolean
}

export function requireAuth() {
  return (req: VercelRequest, res: VercelResponse): AuthContext => {
    // 目前返回未认证状态，后续可以实现JWT认证
    return {
      isAuthenticated: false
    }
  }
}

// 请求日志记录
export function logRequest(req: VercelRequest): void {
  const timestamp = new Date().toISOString()
  const method = req.method
  const url = req.url
  const userAgent = req.headers['user-agent']
  const ip = req.headers['x-forwarded-for'] || req.connection?.remoteAddress
  
  console.log(`[${timestamp}] ${method} ${url} - ${ip} - ${userAgent}`)
}

// 参数解析助手
export function parseId(param: string | string[] | undefined): number {
  if (!param) {
    throw new Error('ID参数缺失')
  }
  
  const id = Array.isArray(param) ? param[0] : param
  const parsedId = parseInt(id, 10)
  
  if (isNaN(parsedId) || parsedId <= 0) {
    throw new Error('无效的ID参数')
  }
  
  return parsedId
}

// 分页参数解析
export interface PaginationParams {
  page: number
  limit: number
  search?: string
}

export function parsePaginationParams(query: any): PaginationParams {
  const page = Math.max(1, parseInt(query.page || '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10', 10)))
  const search = query.search ? String(query.search).trim() : undefined
  
  return { page, limit, search }
}