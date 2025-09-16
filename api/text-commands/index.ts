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

async function getTextCommands(req: VercelRequest, res: VercelResponse): Promise<void> {
  const { page, limit, search } = parsePaginationParams(req.query)
  const subProjectId = req.query.sub_project_id ? parseInt(req.query.sub_project_id as string, 10) : undefined
  const expiredOnly = req.query.expired_only === 'true'
  
  const conditions = []
  if (subProjectId) {
    conditions.push({
      field: 'tc.sub_project_id',
      operator: '=',
      value: subProjectId
    })
  }
  
  if (expiredOnly) {
    conditions.push({
      field: 'tc.expiry_date',
      operator: '< CURRENT_DATE',
      value: '',
      type: 'AND' as const
    })
  }
  
  if (search) {
    conditions.push({
      field: 'tc.command_text ILIKE',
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
      tc.*,
      sp.name as sub_project_name,
      p.name as project_name,
      CASE 
        WHEN tc.expiry_date < CURRENT_DATE THEN 'expired'
        WHEN tc.expiry_date <= CURRENT_DATE + INTERVAL '3 days' THEN 'warning'
        WHEN tc.expiry_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'caution'
        ELSE 'normal'
      END as expiry_status
    FROM text_commands tc
    LEFT JOIN sub_projects sp ON tc.sub_project_id = sp.id
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE tc.is_active = true AND sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
    ORDER BY tc.expiry_date ASC, tc.created_at DESC
  `
  
  const countQuery = `
    SELECT COUNT(*) as count
    FROM text_commands tc
    LEFT JOIN sub_projects sp ON tc.sub_project_id = sp.id
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE tc.is_active = true AND sp.is_active = true AND p.is_active = true ${whereClause ? 'AND ' + whereClause.replace('WHERE ', '') : ''}
  `
  
  const result = await paginatedQuery(baseQuery, countQuery, params, page, limit)
  
  res.status(HTTP_STATUS.OK).json(
    paginatedResponse(result.data, result.total, result.page, result.limit, SUCCESS_MESSAGES.RETRIEVED)
  )
}

async function createTextCommand(req: VercelRequest, res: VercelResponse): Promise<void> {
  const validateData = validateRequestBody({
    sub_project_id: validators.id,
    command_text: validators.commandText,
    expiry_days: validators.expiryDays
  })
  
  const data = validateData(req)
  
  const result = await query(
    'INSERT INTO text_commands (sub_project_id, command_text, expiry_days) VALUES ($1, $2, $3) RETURNING *',
    [data.sub_project_id, data.command_text, data.expiry_days]
  )
  
  res.status(HTTP_STATUS.CREATED).json(
    successResponse(result[0], SUCCESS_MESSAGES.CREATED)
  )
}

async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getTextCommands(req, res)
      break
    case 'POST':
      await createTextCommand(req, res)
      break
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'POST'])