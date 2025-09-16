import type { VercelRequest, VercelResponse } from '@vercel/node'
import { 
  apiHandler, 
  query, 
  successResponse,
  errorResponse,
  parseId,
  HTTP_STATUS,
  SUCCESS_MESSAGES,
  ERROR_MESSAGES
} from '../../_utils'

// 根据项目ID获取子项目列表
async function getSubProjectsByProject(req: VercelRequest, res: VercelResponse): Promise<void> {
  const projectId = parseId(req.query.projectId)
  
  // 验证项目是否存在
  const project = await query(
    'SELECT id FROM projects WHERE id = $1 AND is_active = true',
    [projectId]
  )
  
  if (project.length === 0) {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      errorResponse('指定的项目不存在', HTTP_STATUS.NOT_FOUND)
    )
    return
  }
  
  // 获取子项目列表
  const subProjects = await query(`
    SELECT 
      sp.id,
      sp.project_id,
      sp.name,
      sp.description,
      sp.sort_order,
      sp.created_at,
      sp.updated_at,
      COUNT(DISTINCT spc.id) as content_count,
      COUNT(DISTINCT tc.id) as text_command_count,
      COUNT(CASE WHEN spc.expiry_date < CURRENT_DATE THEN 1 END) + 
      COUNT(CASE WHEN tc.expiry_date < CURRENT_DATE THEN 1 END) as expired_count
    FROM sub_projects sp
    LEFT JOIN sub_project_contents spc ON sp.id = spc.sub_project_id AND spc.is_active = true
    LEFT JOIN text_commands tc ON sp.id = tc.sub_project_id AND tc.is_active = true
    WHERE sp.project_id = $1 AND sp.is_active = true
    GROUP BY sp.id, sp.project_id, sp.name, sp.description, sp.sort_order, sp.created_at, sp.updated_at
    ORDER BY sp.sort_order ASC, sp.created_at DESC
  `, [projectId])
  
  res.status(HTTP_STATUS.OK).json(
    successResponse(subProjects, SUCCESS_MESSAGES.RETRIEVED)
  )
}

// 主处理函数
async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  switch (req.method) {
    case 'GET':
      await getSubProjectsByProject(req, res)
      break
      
    default:
      res.status(HTTP_STATUS.BAD_REQUEST).json(
        errorResponse(ERROR_MESSAGES.INVALID_REQUEST, HTTP_STATUS.BAD_REQUEST)
      )
  }
}

export default apiHandler(handler, ['GET'])