import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createSuccessResponse, createErrorResponse } from '../../utils/response'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json(createErrorResponse('Method not allowed', 405))
    }

    const healthCheck = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0'
    }

    return res.status(200).json(createSuccessResponse(healthCheck, 'API health check successful'))
  } catch (error) {
    console.error('Health check failed:', error)
    return res.status(500).json(createErrorResponse('Health check failed', 500))
  }
}