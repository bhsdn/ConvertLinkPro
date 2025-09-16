import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig } from 'axios'
import type { ApiResponse } from '@/types'

// API配置
const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
}

// 创建axios实例
const apiClient: AxiosInstance = axios.create(API_CONFIG)

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加请求日志
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('[API Request Error]', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('[API Response Error]', error.response?.data || error.message)
    
    // 统一错误处理
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // 处理未授权
          console.warn('未授权访问')
          break
        case 403:
          // 处理禁止访问
          console.warn('禁止访问')
          break
        case 404:
          // 处理资源不存在
          console.warn('请求的资源不存在')
          break
        case 500:
          // 处理服务器错误
          console.error('服务器内部错误')
          break
        default:
          console.error(`请求失败: ${status}`)
      }
      
      return Promise.reject(data || error)
    }
    
    return Promise.reject(error)
  }
)

// 通用API调用函数
export async function apiRequest<T = any>(
  config: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  const response = await apiClient.request<ApiResponse<T>>(config)
  return response.data
}

// GET请求
export async function apiGet<T = any>(
  url: string,
  params?: Record<string, any>
): Promise<ApiResponse<T>> {
  return apiRequest<T>({
    method: 'GET',
    url,
    params
  })
}

// POST请求
export async function apiPost<T = any>(
  url: string,
  data?: any
): Promise<ApiResponse<T>> {
  return apiRequest<T>({
    method: 'POST',
    url,
    data
  })
}

// PUT请求
export async function apiPut<T = any>(
  url: string,
  data?: any
): Promise<ApiResponse<T>> {
  return apiRequest<T>({
    method: 'PUT',
    url,
    data
  })
}

// DELETE请求
export async function apiDelete<T = any>(
  url: string
): Promise<ApiResponse<T>> {
  return apiRequest<T>({
    method: 'DELETE',
    url
  })
}

// 导出axios实例以备特殊用途
export { apiClient }
export default apiClient