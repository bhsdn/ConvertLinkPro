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

async function getContent(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const content = await queryOne(`
    SELECT 
      spc.*,
      ct.name as content_type_name,
      ct.field_type,
      ct.has_expiry
    FROM sub_project_contents spc
    LEFT JOIN content_types ct ON spc.content_type_id = ct.id
    WHERE spc.id = $1 AND spc.is_active = true
  `, [id])
  
  if (!content) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(content, SUCCESS_MESSAGES.RETRIEVED)
  )
}

async function updateContent(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const validateData = validateRequestBody({
    content_value: validators.contentValue,
    expiry_days: validators.expiryDays
  })
  
  const data = validateData(req)
  
  const result = await query(
    'UPDATE sub_project_contents SET content_value = $1, expiry_days = $2, updated_at = NOW() WHERE id = $3 AND is_active = true RETURNING *',
    [data.content_value || null, data.expiry_days || null, id]
  )
  
  if (result.length === 0) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(result[0], SUCCESS_MESSAGES.UPDATED)
  )
}

async function deleteContent(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const result = await query(
    'UPDATE sub_project_contents SET is_active = false, updated_at = NOW() WHERE id = $1 AND is_active = true RETURNING id',
    [id]
  )
  
  if (result.length === 0) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(null, SUCCESS_MESSAGES.DELETED)
  )
}

async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getContent(req, res)
      break
    case 'PUT':
      await updateContent(req, res)
      break
    case 'DELETE':
      await deleteContent(req, res)
      break
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'PUT', 'DELETE'])