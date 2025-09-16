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

// 获取单个子项目详情
async function getSubProject(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const subProject = await queryOne(`
    SELECT 
      sp.id,
      sp.project_id,
      sp.name,
      sp.description,
      sp.sort_order,
      sp.created_at,
      sp.updated_at,
      p.name as project_name,
      COUNT(DISTINCT spc.id) as content_count,
      COUNT(DISTINCT tc.id) as text_command_count,
      COUNT(CASE WHEN spc.expiry_date < CURRENT_DATE THEN 1 END) + 
      COUNT(CASE WHEN tc.expiry_date < CURRENT_DATE THEN 1 END) as expired_count
    FROM sub_projects sp
    LEFT JOIN projects p ON sp.project_id = p.id
    LEFT JOIN sub_project_contents spc ON sp.id = spc.sub_project_id AND spc.is_active = true
    LEFT JOIN text_commands tc ON sp.id = tc.sub_project_id AND tc.is_active = true
    WHERE sp.id = $1 AND sp.is_active = true AND p.is_active = true
    GROUP BY sp.id, sp.project_id, sp.name, sp.description, sp.sort_order, sp.created_at, sp.updated_at, p.name
  `, [id])
  
  if (!subProject) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(subProject, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 更新子项目
async function updateSubProject(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const validateData = validateRequestBody({
    name: validators.subProjectName,
    description: validators.subProjectDescription,
    sort_order: validators.sortOrder
  })
  
  const data = validateData(req)
  
  // 检查子项目是否存在
  const existingSubProject = await queryOne(
    'SELECT id FROM sub_projects WHERE id = $1 AND is_active = true',
    [id]
  )
  
  if (!existingSubProject) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  // 更新子项目
  const result = await query(
    'UPDATE sub_projects SET name = $1, description = $2, sort_order = $3, updated_at = NOW() WHERE id = $4 RETURNING *',
    [data.name, data.description || null, data.sort_order || 0, id]
  )
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(result[0], SUCCESS_MESSAGES.UPDATED)
  )
}

// 删除子项目（软删除）
async function deleteSubProject(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  // 检查子项目是否存在
  const existingSubProject = await queryOne(
    'SELECT id FROM sub_projects WHERE id = $1 AND is_active = true',
    [id]
  )
  
  if (!existingSubProject) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  // 软删除子项目（同时软删除相关内容）
  await query(
    'UPDATE sub_projects SET is_active = false, updated_at = NOW() WHERE id = $1',
    [id]
  )
  
  await query(
    'UPDATE sub_project_contents SET is_active = false, updated_at = NOW() WHERE sub_project_id = $1',
    [id]
  )
  
  await query(
    'UPDATE text_commands SET is_active = false, updated_at = NOW() WHERE sub_project_id = $1',
    [id]
  )
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(null, SUCCESS_MESSAGES.DELETED)
  )
}

// 主处理函数
async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getSubProject(req, res)
      break
      
    case 'PUT':
      await updateSubProject(req, res)
      break
      
    case 'DELETE':
      await deleteSubProject(req, res)
      break
      
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'PUT', 'DELETE'])