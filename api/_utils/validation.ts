import type { VercelRequest } from '@vercel/node'

// 验证错误类
export class ValidationError extends Error {
  public field: string
  public code: string

  constructor(message: string, field: string, code: string = 'VALIDATION_ERROR') {
    super(message)
    this.name = 'ValidationError'
    this.field = field
    this.code = code
  }
}

// 基础验证器接口
export interface Validator<T = any> {
  validate(value: any, field: string): T
}

// 字符串验证器
export class StringValidator implements Validator<string> {
  constructor(
    private options: {
      required?: boolean
      minLength?: number
      maxLength?: number
      pattern?: RegExp
      trim?: boolean
    } = {}
  ) {}

  validate(value: any, field: string): string {
    // 处理空值
    if (value === null || value === undefined || value === '') {
      if (this.options.required) {
        throw new ValidationError(`${field}不能为空`, field, 'REQUIRED')
      }
      return ''
    }

    // 转换为字符串并处理空白字符
    let str = String(value)
    if (this.options.trim !== false) {
      str = str.trim()
    }

    // 再次检查空值（处理只有空白字符的情况）
    if (str === '' && this.options.required) {
      throw new ValidationError(`${field}不能为空`, field, 'REQUIRED')
    }

    // 长度验证
    if (this.options.minLength && str.length < this.options.minLength) {
      throw new ValidationError(
        `${field}长度不能少于${this.options.minLength}个字符`,
        field,
        'MIN_LENGTH'
      )
    }

    if (this.options.maxLength && str.length > this.options.maxLength) {
      throw new ValidationError(
        `${field}长度不能超过${this.options.maxLength}个字符`,
        field,
        'MAX_LENGTH'
      )
    }

    // 正则验证
    if (this.options.pattern && !this.options.pattern.test(str)) {
      throw new ValidationError(`${field}格式不正确`, field, 'PATTERN')
    }

    return str
  }
}

// 数字验证器
export class NumberValidator implements Validator<number> {
  constructor(
    private options: {
      required?: boolean
      min?: number
      max?: number
      integer?: boolean
    } = {}
  ) {}

  validate(value: any, field: string): number {
    // 处理空值
    if (value === null || value === undefined || value === '') {
      if (this.options.required) {
        throw new ValidationError(`${field}不能为空`, field, 'REQUIRED')
      }
      return 0
    }

    // 转换为数字
    const num = Number(value)
    if (isNaN(num)) {
      throw new ValidationError(`${field}必须是有效的数字`, field, 'INVALID_NUMBER')
    }

    // 整数验证
    if (this.options.integer && !Number.isInteger(num)) {
      throw new ValidationError(`${field}必须是整数`, field, 'INTEGER_REQUIRED')
    }

    // 范围验证
    if (this.options.min !== undefined && num < this.options.min) {
      throw new ValidationError(
        `${field}不能小于${this.options.min}`,
        field,
        'MIN_VALUE'
      )
    }

    if (this.options.max !== undefined && num > this.options.max) {
      throw new ValidationError(
        `${field}不能大于${this.options.max}`,
        field,
        'MAX_VALUE'
      )
    }

    return num
  }
}

// 布尔值验证器
export class BooleanValidator implements Validator<boolean> {
  constructor(private options: { required?: boolean } = {}) {}

  validate(value: any, field: string): boolean {
    if (value === null || value === undefined) {
      if (this.options.required) {
        throw new ValidationError(`${field}不能为空`, field, 'REQUIRED')
      }
      return false
    }

    if (typeof value === 'boolean') {
      return value
    }

    if (typeof value === 'string') {
      const lower = value.toLowerCase().trim()
      if (['true', '1', 'yes', 'on'].includes(lower)) return true
      if (['false', '0', 'no', 'off'].includes(lower)) return false
    }

    if (typeof value === 'number') {
      return value !== 0
    }

    throw new ValidationError(`${field}必须是有效的布尔值`, field, 'INVALID_BOOLEAN')
  }
}

// URL验证器
export class UrlValidator implements Validator<string> {
  constructor(private options: { required?: boolean } = {}) {}

  validate(value: any, field: string): string {
    const str = new StringValidator(this.options).validate(value, field)
    
    if (!str && !this.options.required) {
      return str
    }

    try {
      new URL(str)
      return str
    } catch {
      throw new ValidationError(`${field}必须是有效的URL`, field, 'INVALID_URL')
    }
  }
}

// 枚举验证器
export class EnumValidator<T extends string> implements Validator<T> {
  constructor(
    private values: T[],
    private options: { required?: boolean } = {}
  ) {}

  validate(value: any, field: string): T {
    const str = new StringValidator(this.options).validate(value, field)
    
    if (!str && !this.options.required) {
      return str as T
    }

    if (!this.values.includes(str as T)) {
      throw new ValidationError(
        `${field}必须是以下值之一: ${this.values.join(', ')}`,
        field,
        'INVALID_ENUM'
      )
    }

    return str as T
  }
}

// 验证schema定义
export interface ValidationSchema {
  [key: string]: Validator
}

// 验证函数
export function validateData<T = any>(
  data: any,
  schema: ValidationSchema
): T {
  const result: any = {}
  const errors: Array<{ field: string; message: string; code: string }> = []

  for (const [field, validator] of Object.entries(schema)) {
    try {
      result[field] = validator.validate(data[field], field)
    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push({
          field: error.field,
          message: error.message,
          code: error.code
        })
      } else {
        errors.push({
          field,
          message: `${field}验证失败`,
          code: 'VALIDATION_ERROR'
        })
      }
    }
  }

  if (errors.length > 0) {
    const error = new Error('数据验证失败')
    ;(error as any).errors = errors
    ;(error as any).code = 'VALIDATION_ERRORS'
    throw error
  }

  return result
}

// 请求体验证中间件
export function validateRequestBody<T = any>(schema: ValidationSchema) {
  return (req: VercelRequest): T => {
    try {
      return validateData<T>(req.body, schema)
    } catch (error) {
      throw error
    }
  }
}

// 查询参数验证中间件
export function validateQuery<T = any>(schema: ValidationSchema) {
  return (req: VercelRequest): T => {
    try {
      return validateData<T>(req.query, schema)
    } catch (error) {
      throw error
    }
  }
}

// 预定义验证器
export const validators = {
  // 项目相关
  projectName: new StringValidator({ required: true, minLength: 1, maxLength: 255 }),
  projectDescription: new StringValidator({ maxLength: 1000 }),
  
  // 子项目相关
  subProjectName: new StringValidator({ required: true, minLength: 1, maxLength: 255 }),
  subProjectDescription: new StringValidator({ maxLength: 1000 }),
  sortOrder: new NumberValidator({ min: 0, integer: true }),
  
  // 内容类型相关
  contentTypeName: new StringValidator({ required: true, minLength: 1, maxLength: 100 }),
  fieldType: new EnumValidator(['text', 'url', 'image', 'date', 'number'], { required: true }),
  hasExpiry: new BooleanValidator(),
  
  // 内容相关
  contentValue: new StringValidator({ maxLength: 2000 }),
  expiryDays: new NumberValidator({ min: 1, max: 365, integer: true }),
  
  // 文字口令相关
  commandText: new StringValidator({ required: true, minLength: 1, maxLength: 500 }),
  
  // 通用
  id: new NumberValidator({ required: true, min: 1, integer: true }),
  page: new NumberValidator({ min: 1, integer: true }),
  limit: new NumberValidator({ min: 1, max: 100, integer: true }),
  search: new StringValidator({ maxLength: 100 }),
  url: new UrlValidator()
}