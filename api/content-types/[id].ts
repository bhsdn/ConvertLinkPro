import type { VercelRequest, VercelResponse } from '@vercel/node'
import { 
  apiHandler, 
  query, 
  queryOne,
  successResponse,
  errorResponse,
  parseId,
  validateRequestBody,
  validators,
  HTTP_STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES
} from '../_utils'

// 获取单个内容类型
async function getContentType(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const contentType = await queryOne(`
    SELECT 
      id,
      name,
      field_type,
      has_expiry,
      is_system,
      description,
      created_at
    FROM content_types
    WHERE id = $1
  `, [id])
  
  if (!contentType) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(contentType, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 更新内容类型（仅允许更新非系统类型）
async function updateContentType(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const validateData = validateRequestBody({
    name: validators.contentTypeName,
    field_type: validators.fieldType,
    has_expiry: validators.hasExpiry,
    description: validators.projectDescription
  })
  
  const data = validateData(req)
  
  // 检查内容类型是否存在且非系统类型
  const existingContentType = await queryOne(
    'SELECT id, is_system FROM content_types WHERE id = $1',
    [id]
  )
  
  if (!existingContentType) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  if (existingContentType.is_system) {
    res.status(HTTP_STATUS.FORBIDDEN).json(
      errorResponse('系统内容类型不允许修改', HTTP_STATUS.FORBIDDEN)
    )
    return
  }
  
  // 检查名称是否与其他类型冲突
  const nameConflict = await query(
    'SELECT id FROM content_types WHERE name = $1 AND id != $2',
    [data.name, id]
  )
  
  if (nameConflict.length > 0) {
    res.status(HTTP_STATUS.CONFLICT).json(
      errorResponse('内容类型名称已存在', HTTP_STATUS.CONFLICT)
    )
    return
  }
  
  const result = await query(
    'UPDATE content_types SET name = $1, field_type = $2, has_expiry = $3, description = $4 WHERE id = $5 RETURNING *',
    [data.name, data.field_type, data.has_expiry || false, data.description || null, id]
  )
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(result[0], SUCCESS_MESSAGES.UPDATED)
  )
}

// 删除内容类型（仅允许删除非系统类型且未被使用的类型）
async function deleteContentType(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  // 检查内容类型是否存在且非系统类型
  const existingContentType = await queryOne(
    'SELECT id, is_system FROM content_types WHERE id = $1',
    [id]
  )
  
  if (!existingContentType) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  if (existingContentType.is_system) {
    res.status(HTTP_STATUS.FORBIDDEN).json(
      errorResponse('系统内容类型不允许删除', HTTP_STATUS.FORBIDDEN)
    )
    return
  }
  
  // 检查是否有子项目内容在使用此类型
  const usageCount = await queryOne(
    'SELECT COUNT(*) as count FROM sub_project_contents WHERE content_type_id = $1 AND is_active = true',
    [id]
  )
  
  if (parseInt(usageCount?.count || '0', 10) > 0) {
    res.status(HTTP_STATUS.CONFLICT).json(
      errorResponse('该内容类型正在被使用，无法删除', HTTP_STATUS.CONFLICT)
    )
    return
  }
  
  await query('DELETE FROM content_types WHERE id = $1', [id])
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(null, SUCCESS_MESSAGES.DELETED)
  )
}

// 主处理函数
async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getContentType(req, res)
      break
      
    case 'PUT':
      await updateContentType(req, res)
      break
      
    case 'DELETE':
      await deleteContentType(req, res)
      break
      
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'PUT', 'DELETE'])