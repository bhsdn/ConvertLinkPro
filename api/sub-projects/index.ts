import type { VercelRequest, VercelResponse } from '@vercel/node'
import { 
  apiHandler, 
  query, 
  paginatedQuery,
  buildWhereClause,
  successResponse,
  paginatedResponse,
  errorResponse,
  parsePaginationParams,
  validateRequestBody,
  validators,
  HTTP_STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES
} from '../_utils'

// 获取子项目列表
async function getSubProjects(req: VercelRequest, res: VercelResponse): Promise<void> {
  const { page, limit, search } = parsePaginationParams(req.query)
  const projectId = req.query.project_id ? parseInt(req.query.project_id as string, 10) : undefined
  
  // 构建查询条件
  const conditions = []
  if (search) {
    conditions.push({
      field: '(sp.name ILIKE',
      operator: '$1 OR sp.description ILIKE $1)',
      value: `%${search}%`
    })
  }
  
  if (projectId) {
    conditions.push({
      field: 'sp.project_id',
      operator: '=',
      value: projectId,
      type: 'AND' as const
    })
  }
  
  const { whereClause, params } = conditions.length > 0 
    ? buildWhereClause(conditions)
    : { whereClause: '', params: [] }
  
  // 基础查询
  const baseQuery = `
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
    WHERE sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
    GROUP BY sp.id, sp.project_id, sp.name, sp.description, sp.sort_order, sp.created_at, sp.updated_at, p.name
    ORDER BY sp.sort_order ASC, sp.created_at DESC
  `
  
  // 计数查询
  const countQuery = `
    SELECT COUNT(*) as count
    FROM sub_projects sp
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
  `
  
  const result = await paginatedQuery(baseQuery, countQuery, params, page, limit)
  
  res.status(HTTP_STATUS.OK).json(
    paginatedResponse(result.data, result.total, result.page, result.limit, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 创建子项目
async function createSubProject(req: VercelRequest, res: VercelResponse): Promise<void> {
  const validateData = validateRequestBody({
    project_id: validators.id,
    name: validators.subProjectName,
    description: validators.subProjectDescription,
    sort_order: validators.sortOrder
  })
  
  const data = validateData(req)
  
  // 验证项目是否存在
  const project = await query(
    'SELECT id FROM projects WHERE id = $1 AND is_active = true',
    [data.project_id]
  )
  
  if (project.length === 0) {
    res.status(HTTP_STATUS.BAD_REQUEST).json(
      errorResponse('指定的项目不存在', HTTP_STATUS.BAD_REQUEST)
    )
    return
  }
  
  // 如果没有指定排序，自动设置为最大值+1
  let sortOrder = data.sort_order
  if (sortOrder === undefined) {
    const maxSort = await query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next_sort FROM sub_projects WHERE project_id = $1 AND is_active = true',
      [data.project_id]
    )
    sortOrder = maxSort[0].next_sort
  }
  
  const result = await query(
    'INSERT INTO sub_projects (project_id, name, description, sort_order) VALUES ($1, $2, $3, $4) RETURNING *',
    [data.project_id, data.name, data.description || null, sortOrder]
  )
  
  res.status(HTTP_STATUS.CREATED).json(
    successResponse(result[0], SUCCESS_MESSAGES.CREATED)
  )
}

// 主处理函数
async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getSubProjects(req, res)
      break
      
    case 'POST':
      await createSubProject(req, res)
      break
      
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'POST'])