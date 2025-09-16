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

async function getTextCommand(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const textCommand = await queryOne(`
    SELECT 
      tc.*,
      sp.name as sub_project_name,
      p.name as project_name
    FROM text_commands tc
    LEFT JOIN sub_projects sp ON tc.sub_project_id = sp.id
    LEFT JOIN projects p ON sp.project_id = p.id
    WHERE tc.id = $1 AND tc.is_active = true
  `, [id])
  
  if (!textCommand) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse(ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(textCommand, SUCCESS_MESSAGES.RETRIEVED)
  )
}

async function updateTextCommand(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const validateData = validateRequestBody({
    command_text: validators.commandText,
    expiry_days: validators.expiryDays
  })
  
  const data = validateData(req)
  
  const result = await query(
    'UPDATE text_commands SET command_text = $1, expiry_days = $2, updated_at = NOW() WHERE id = $3 AND is_active = true RETURNING *',
    [data.command_text, data.expiry_days, id]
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

async function deleteTextCommand(req: VercelRequest, res: VercelResponse): Promise<void> {
  const id = parseId(req.query.id)
  
  const result = await query(
    'UPDATE text_commands SET is_active = false, updated_at = NOW() WHERE id = $1 AND is_active = true RETURNING id',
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
      await getTextCommand(req, res)
      break
    case 'PUT':
      await updateTextCommand(req, res)
      break
    case 'DELETE':
      await deleteTextCommand(req, res)
      break
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET', 'PUT', 'DELETE'])