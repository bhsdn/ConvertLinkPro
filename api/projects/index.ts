import type { VercelRequest, VercelResponse } from '@vercel/node'
import { successResponse, errorResponse, paginatedResponse } from '../_utils/response'

// 模拟项目数据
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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  try {
    switch (req.method) {
      case 'GET':
        return await getProjects(req, res)
      case 'POST':
        return await createProject(req, res)
      default:
        return res.status(405).json(errorResponse('Method not allowed', 405))
    }
  } catch (error) {
    console.error('API Error:', error)
    return res.status(500).json(errorResponse('Internal server error', 500))
  }
}

// 获取项目列表
async function getProjects(req: VercelRequest, res: VercelResponse) {
  const page = parseInt(req.query.page as string) || 1
  const limit = parseInt(req.query.limit as string) || 10
  const search = (req.query.search as string) || ''

  let filteredProjects = mockProjects

  // 搜索过滤
  if (search) {
    filteredProjects = mockProjects.filter(project =>
      project.name.toLowerCase().includes(search.toLowerCase()) ||
      (project.description && project.description.toLowerCase().includes(search.toLowerCase()))
    )
  }

  // 分页
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex)

  const total = filteredProjects.length
  const totalPages = Math.ceil(total / limit)

  return res.status(200).json(paginatedResponse(
    paginatedProjects,
    total,
    page,
    limit,
    '获取项目列表成功'
  ))
}

// 创建项目
async function createProject(req: VercelRequest, res: VercelResponse) {
  const { name, description } = req.body

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json(errorResponse('项目名称不能为空', 400))
  }

  const newProject = {
    id: mockProjects.length + 1,
    name: name.trim(),
    description: description?.trim() || '',
    sub_project_count: 0,
    total_contents: 0,
    expired_contents: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true
  }

  mockProjects.push(newProject)

  return res.status(201).json(successResponse(newProject, '项目创建成功', 201))
}