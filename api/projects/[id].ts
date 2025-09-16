import type { VercelRequest, VercelResponse } from '@vercel/node'
import { successResponse, errorResponse } from '../_utils/response'

// 模拟项目数据 (应该从数据库获取，这里用于开发测试)
const mockProjects = [
  {
    id: 1,
    name: '淘宝推广项目',
    description: '淘宝商品推广活动管理',
    sub_project_count: 2,
    total_contents: 5,
    expired_contents: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true
  },
  {
    id: 2,
    name: '京东推广项目',
    description: '京东商品推广活动管理',
    sub_project_count: 1,
    total_contents: 3,
    expired_contents: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true
  }
]

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  const projectId = parseInt(req.query.id as string)

  if (!projectId || isNaN(projectId)) {
    return res.status(400).json(errorResponse('无效的项目ID', 400))
  }

  try {
    switch (req.method) {
      case 'GET':
        return await getProject(req, res, projectId)
      case 'PUT':
        return await updateProject(req, res, projectId)
      case 'DELETE':
        return await deleteProject(req, res, projectId)
      default:
        return res.status(405).json(errorResponse('Method not allowed', 405))
    }
  } catch (error) {
    console.error('API Error:', error)
    return res.status(500).json(errorResponse('Internal server error', 500))
  }
}

// 获取单个项目
async function getProject(req: VercelRequest, res: VercelResponse, projectId: number) {
  const project = mockProjects.find(p => p.id === projectId && p.is_active)

  if (!project) {
    return res.status(404).json(errorResponse('项目不存在', 404))
  }

  return res.status(200).json(successResponse(project, '获取项目详情成功'))
}

// 更新项目
async function updateProject(req: VercelRequest, res: VercelResponse, projectId: number) {
  const { name, description } = req.body
  const projectIndex = mockProjects.findIndex(p => p.id === projectId && p.is_active)

  if (projectIndex === -1) {
    return res.status(404).json(errorResponse('项目不存在', 404))
  }

  // 验证数据
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json(errorResponse('项目名称不能为空', 400))
    }
    mockProjects[projectIndex].name = name.trim()
  }

  if (description !== undefined) {
    mockProjects[projectIndex].description = typeof description === 'string' ? description.trim() : ''
  }

  mockProjects[projectIndex].updated_at = new Date().toISOString()

  return res.status(200).json(successResponse(mockProjects[projectIndex], '项目更新成功'))
}

// 删除项目 (软删除)
async function deleteProject(req: VercelRequest, res: VercelResponse, projectId: number) {
  const projectIndex = mockProjects.findIndex(p => p.id === projectId && p.is_active)

  if (projectIndex === -1) {
    return res.status(404).json(errorResponse('项目不存在', 404))
  }

  // 软删除
  mockProjects[projectIndex].is_active = false
  mockProjects[projectIndex].updated_at = new Date().toISOString()

  return res.status(200).json(successResponse(null, '项目删除成功'))
}