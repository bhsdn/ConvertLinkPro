import type { VercelRequest, VercelResponse } from '@vercel/node'
import { 
  apiHandler, 
  query, 
  successResponse,
  errorResponse,
  validateRequestBody,
  validators,
  HTTP_STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES
} from '../_utils'

// 获取所有内容类型
async function getContentTypes(req: VercelRequest, res: VercelResponse): Promise<void> {
  const contentTypes = await query(`
    SELECT 
      id,
      name,
      field_type,
      has_expiry,
      is_system,
      description,
      created_at
    FROM content_types
    ORDER BY is_system DESC, name ASC
  `)
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(contentTypes, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 创建内容类型（仅允许创建非系统类型）
async function createContentType(req: VercelRequest, res: VercelResponse): Promise<void> {
  const validateData = validateRequestBody({
    name: validators.contentTypeName,
    field_type: validators.fieldType,
    has_expiry: validators.hasExpiry,
    description: validators.projectDescription // 复用项目描述验证器
  })
  
  const data = validateData(req)
  
  // 检查名称是否已存在
  const existing = await query(
    'SELECT id FROM content_types WHERE name = $1',
    [data.name]
  )
  
  if (existing.length > 0) {
    res.status(HTTP_STATUS.CONFLICT).json(
      errorResponse('内容类型名称已存在', HTTP_STATUS.CONFLICT)
    )
    return
  }
  
  const result = await query(
    'INSERT INTO content_types (name, field_type, has_expiry, is_system, description) VALUES ($1, $2, $3, false, $4) RETURNING *',
    [data.name, data.field_type, data.has_expiry || false, data.description || null]
  )
  
  res.status(HTTP_STATUS.CREATED).json(
    successResponse(result[0], SUCCESS_MESSAGES.CREATED)
  )
}

// 主处理函数
async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getContentTypes(req, res)
      break
      
    case 'POST':
      await createContentType(req, res)
      break
      
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'POST'])