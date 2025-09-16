// 常用常量定义

// HTTP状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const

// 预设内容类型
export const PRESET_CONTENT_TYPES = [
  {
    name: '短链接',
    field_type: 'url',
    has_expiry: false,
    description: '推广短链接，无时效性'
  },
  {
    name: '长链接',
    field_type: 'url',
    has_expiry: false,
    description: '推广长链接，无时效性'
  },
  {
    name: '团口令',
    field_type: 'text',
    has_expiry: true,
    description: '团购口令，有时效性限制'
  },
  {
    name: '唤起协议',
    field_type: 'text',
    has_expiry: false,
    description: 'App唤起协议，无时效性'
  },
  {
    name: 'H5图片',
    field_type: 'image',
    has_expiry: false,
    description: 'H5页面图片资源，无时效性'
  },
  {
    name: '小程序图片',
    field_type: 'image',
    has_expiry: false,
    description: '小程序图片资源，无时效性'
  }
] as const

// 字段类型选项
export const FIELD_TYPE_OPTIONS = [
  { value: 'text', label: '文本', description: '纯文本内容' },
  { value: 'url', label: 'URL', description: '链接地址' },
  { value: 'image', label: '图片', description: '图片URL' },
  { value: 'date', label: '日期', description: '日期时间' },
  { value: 'number', label: '数字', description: '数值' }
] as const

// 过期状态配置
export const EXPIRY_STATUS_CONFIG = {
  normal: {
    color: '#67c23a',
    bgColor: '#f0f9ff',
    textClass: 'text-green-600',
    bgClass: 'bg-green-50'
  },
  caution: {
    color: '#e6a23c',
    bgColor: '#fdf6ec',
    textClass: 'text-yellow-600',
    bgClass: 'bg-yellow-50'
  },
  warning: {
    color: '#f56c6c',
    bgColor: '#fef0f0',
    textClass: 'text-red-600',
    bgClass: 'bg-red-50'
  },
  expired: {
    color: '#f56c6c',
    bgColor: '#fef0f0',
    textClass: 'text-red-600',
    bgClass: 'bg-red-50'
  }
} as const

// 分页配置
export const PAGINATION_CONFIG = {
  defaultPageSize: 10,
  pageSizes: [10, 20, 50, 100],
  layout: 'total, sizes, prev, pager, next, jumper'
} as const

// 表单验证配置
export const VALIDATION_CONFIG = {
  projectName: {
    minLength: 1,
    maxLength: 255
  },
  projectDescription: {
    maxLength: 1000
  },
  subProjectName: {
    minLength: 1,
    maxLength: 255
  },
  subProjectDescription: {
    maxLength: 1000
  },
  contentValue: {
    maxLength: 2000
  },
  expiryDays: {
    min: 1,
    max: 365
  },
  commandText: {
    minLength: 1,
    maxLength: 500
  },
  contentTypeName: {
    minLength: 1,
    maxLength: 100
  },
  sortOrder: {
    min: 0,
    max: 9999
  }
} as const

// 时间配置
export const TIME_CONFIG = {
  dateFormat: 'yyyy-MM-dd',
  dateTimeFormat: 'yyyy-MM-dd HH:mm',
  timeFormat: 'HH:mm:ss',
  friendlyDateFormat: 'MM-dd HH:mm'
} as const

// 消息配置
export const MESSAGE_CONFIG = {
  duration: 3000,
  showClose: true,
  center: false
} as const

// API配置
export const API_CONFIG = {
  timeout: 10000,
  retryTimes: 3,
  retryDelay: 1000
} as const

// 响应式断点配置
export const BREAKPOINTS = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600
} as const

// Element Plus 组件尺寸
export const COMPONENT_SIZES = ['large', 'default', 'small'] as const

// 主题色配置
export const THEME_COLORS = {
  primary: '#409EFF',
  success: '#67C23A',
  warning: '#E6A23C',
  danger: '#F56C6C',
  info: '#909399'
} as const

// 本地存储键名
export const STORAGE_KEYS = {
  USER_PREFERENCES: 'user_preferences',
  THEME_CONFIG: 'theme_config',
  LANGUAGE: 'language',
  RECENT_PROJECTS: 'recent_projects',
  CACHE_TIMESTAMP: 'cache_timestamp'
} as const

// 路由路径
export const ROUTES = {
  HOME: '/',
  PROJECTS: '/projects',
  PROJECT_DETAIL: '/projects/:id',
  SUB_PROJECT_DETAIL: '/sub-projects/:id',
  SETTINGS: '/settings',
  NOT_FOUND: '/404'
} as const

// 权限定义（为后续扩展预留）
export const PERMISSIONS = {
  PROJECT_VIEW: 'project:view',
  PROJECT_CREATE: 'project:create',
  PROJECT_UPDATE: 'project:update',
  PROJECT_DELETE: 'project:delete',
  SUB_PROJECT_VIEW: 'sub_project:view',
  SUB_PROJECT_CREATE: 'sub_project:create',
  SUB_PROJECT_UPDATE: 'sub_project:update',
  SUB_PROJECT_DELETE: 'sub_project:delete',
  CONTENT_VIEW: 'content:view',
  CONTENT_CREATE: 'content:create',
  CONTENT_UPDATE: 'content:update',
  CONTENT_DELETE: 'content:delete'
} as const

// 错误代码
export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  SERVER_ERROR: 'SERVER_ERROR',
  TIMEOUT: 'TIMEOUT'
} as const

// 成功提示信息
export const SUCCESS_MESSAGES = {
  PROJECT_CREATED: '项目创建成功',
  PROJECT_UPDATED: '项目更新成功',
  PROJECT_DELETED: '项目删除成功',
  SUB_PROJECT_CREATED: '子项目创建成功',
  SUB_PROJECT_UPDATED: '子项目更新成功',
  SUB_PROJECT_DELETED: '子项目删除成功',
  CONTENT_CREATED: '内容创建成功',
  CONTENT_UPDATED: '内容更新成功',
  CONTENT_DELETED: '内容删除成功',
  COMMAND_CREATED: '口令创建成功',
  COMMAND_UPDATED: '口令更新成功',
  COMMAND_DELETED: '口令删除成功',
  COPY_SUCCESS: '复制成功'
} as const

// 错误提示信息
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败',
  VALIDATION_ERROR: '数据验证失败',
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '禁止访问',
  NOT_FOUND: '资源不存在',
  SERVER_ERROR: '服务器错误',
  TIMEOUT: '请求超时',
  UNKNOWN_ERROR: '未知错误'
} as const