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

// 获取内容列表
async function getContents(req: VercelRequest, res: VercelResponse): Promise<void> {
  const { page, limit, search } = parsePaginationParams(req.query)
  const subProjectId = req.query.sub_project_id ? parseInt(req.query.sub_project_id as string, 10) : undefined
  const contentTypeId = req.query.content_type_id ? parseInt(req.query.content_type_id as string, 10) : undefined
  const expiredOnly = req.query.expired_only === 'true'
  
  const conditions = []
  if (subProjectId) {
    conditions.push({
      field: 'spc.sub_project_id',
      operator: '=',
      value: subProjectId
    })
  }
  
  if (contentTypeId) {
    conditions.push({
      field: 'spc.content_type_id',
      operator: '=',
      value: contentTypeId,
      type: 'AND' as const
    })
  }
  
  if (expiredOnly) {
    conditions.push({
      field: 'spc.expiry_date',
      operator: '< CURRENT_DATE',
      value: '',
      type: 'AND' as const
    })
  }
  
  if (search) {
    conditions.push({
      field: 'spc.content_value ILIKE',
      operator: '',
      value: `%${search}%`,
      type: 'AND' as const
    })
  }
  
  const { whereClause, params } = conditions.length > 0 
    ? buildWhereClause(conditions)
    : { whereClause: '', params: [] }
  
  const baseQuery = `
    SELECT 
      spc.id,
      spc.sub_project_id,
      spc.content_type_id,
      spc.content_value,
      spc.expiry_days,
      spc.expiry_date,
      spc.created_at,
      spc.updated_at,
      ct.name as content_type_name,
      ct.field_type,
      ct.has_expiry,
      sp.name as sub_project_name,
      p.name as project_name
    FROM sub_project_contents spc
    LEFT JOIN content_types ct ON spc.content_type_id = ct.id
    LEFT JOIN sub_projects sp ON spc.sub_project_id = sp.id
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE spc.is_active = true AND sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
    ORDER BY spc.updated_at DESC
  `
  
  const countQuery = `
    SELECT COUNT(*) as count
    FROM sub_project_contents spc
    LEFT JOIN sub_projects sp ON spc.sub_project_id = sp.id
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE spc.is_active = true AND sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
  `
  
  const result = await paginatedQuery(baseQuery, countQuery, params, page, limit)
  
  res.status(HTTP_STATUS.OK).json(
    paginatedResponse(result.data, result.total, result.page, result.limit, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 创建内容
async function createContent(req: VercelRequest, res: VercelResponse): Promise<void> {
  const validateData = validateRequestBody({
    sub_project_id: validators.id,
    content_type_id: validators.id,
    content_value: validators.contentValue,
    expiry_days: validators.expiryDays
  })
  
  const data = validateData(req)
  
  const result = await query(
    'INSERT INTO sub_project_contents (sub_project_id, content_type_id, content_value, expiry_days) VALUES ($1, $2, $3, $4) RETURNING *',
    [data.sub_project_id, data.content_type_id, data.content_value || null, data.expiry_days || null]
  )
  
  res.status(HTTP_STATUS.CREATED).json(
    successResponse(result[0], SUCCESS_MESSAGES.CREATED)
  )
}

async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getContents(req, res)
      break
    case 'POST':
      await createContent(req, res)
      break
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'POST'])