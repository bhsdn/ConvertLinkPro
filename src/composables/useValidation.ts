import { ref } from 'vue'

// 验证规则类型
interface ValidationRule {
  required?: boolean
  min?: number
  max?: number
  pattern?: RegExp
  validator?: (value: any) => boolean | string
  message?: string
}

interface ValidationRules {
  [key: string]: ValidationRule[]
}

export function useValidation() {
  const errors = ref<Record<string, string>>({})
  const isValidating = ref(false)

  /**
   * 验证单个字段
   * @param value 字段值
   * @param rules 验证规则
   * @param fieldName 字段名称
   * @returns 验证结果
   */
  const validateField = (value: any, rules: ValidationRule[], fieldName: string) => {
    for (const rule of rules) {
      // 必填验证
      if (rule.required) {
        if (value === null || value === undefined || value === '') {
          const message = rule.message || `${fieldName}不能为空`
          errors.value[fieldName] = message
          return false
        }
      }

      // 如果值为空且不是必填，跳过其他验证
      if (!rule.required && (value === null || value === undefined || value === '')) {
        continue
      }

      // 最小长度验证
      if (rule.min !== undefined) {
        if (typeof value === 'string' && value.length < rule.min) {
          const message = rule.message || `${fieldName}长度不能少于${rule.min}个字符`
          errors.value[fieldName] = message
          return false
        }
        if (typeof value === 'number' && value < rule.min) {
          const message = rule.message || `${fieldName}不能小于${rule.min}`
          errors.value[fieldName] = message
          return false
        }
      }

      // 最大长度验证
      if (rule.max !== undefined) {
        if (typeof value === 'string' && value.length > rule.max) {
          const message = rule.message || `${fieldName}长度不能超过${rule.max}个字符`
          errors.value[fieldName] = message
          return false
        }
        if (typeof value === 'number' && value > rule.max) {
          const message = rule.message || `${fieldName}不能大于${rule.max}`
          errors.value[fieldName] = message
          return false
        }
      }

      // 正则验证
      if (rule.pattern) {
        if (typeof value === 'string' && !rule.pattern.test(value)) {
          const message = rule.message || `${fieldName}格式不正确`
          errors.value[fieldName] = message
          return false
        }
      }

      // 自定义验证器
      if (rule.validator) {
        const result = rule.validator(value)
        if (result !== true) {
          const message = typeof result === 'string' ? result : (rule.message || `${fieldName}验证失败`)
          errors.value[fieldName] = message
          return false
        }
      }
    }

    // 验证通过，清除错误
    delete errors.value[fieldName]
    return true
  }

  /**
   * 验证整个表单
   * @param data 表单数据
   * @param rules 验证规则
   * @returns 验证结果
   */
  const validateForm = (data: Record<string, any>, rules: ValidationRules) => {
    isValidating.value = true
    errors.value = {}

    let isValid = true

    for (const [fieldName, fieldRules] of Object.entries(rules)) {
      const value = data[fieldName]
      const fieldValid = validateField(value, fieldRules, fieldName)
      if (!fieldValid) {
        isValid = false
      }
    }

    isValidating.value = false
    return isValid
  }

  /**
   * 清除所有验证错误
   */
  const clearErrors = () => {
    errors.value = {}
  }

  /**
   * 清除指定字段的验证错误
   * @param fieldName 字段名称
   */
  const clearFieldError = (fieldName: string) => {
    delete errors.value[fieldName]
  }

  /**
   * 设置字段错误
   * @param fieldName 字段名称
   * @param message 错误信息
   */
  const setFieldError = (fieldName: string, message: string) => {
    errors.value[fieldName] = message
  }

  /**
   * 检查字段是否有错误
   * @param fieldName 字段名称
   * @returns 是否有错误
   */
  const hasFieldError = (fieldName: string) => {
    return fieldName in errors.value
  }

  /**
   * 获取字段错误信息
   * @param fieldName 字段名称
   * @returns 错误信息
   */
  const getFieldError = (fieldName: string) => {
    return errors.value[fieldName] || ''
  }

  /**
   * 检查表单是否有错误
   * @returns 是否有错误
   */
  const hasErrors = () => {
    return Object.keys(errors.value).length > 0
  }

  // 预定义的验证规则
  const rules = {
    required: (message?: string): ValidationRule => ({
      required: true,
      message: message || '此字段为必填项'
    }),

    minLength: (min: number, message?: string): ValidationRule => ({
      min,
      message: message || `长度不能少于${min}个字符`
    }),

    maxLength: (max: number, message?: string): ValidationRule => ({
      max,
      message: message || `长度不能超过${max}个字符`
    }),

    range: (min: number, max: number, message?: string): ValidationRule => ({
      min,
      max,
      message: message || `长度应在${min}-${max}个字符之间`
    }),

    email: (message?: string): ValidationRule => ({
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: message || '请输入有效的邮箱地址'
    }),

    url: (message?: string): ValidationRule => ({
      validator: (value: string) => {
        try {
          new URL(value)
          return true
        } catch {
          return false
        }
      },
      message: message || '请输入有效的URL地址'
    }),

    phone: (message?: string): ValidationRule => ({
      pattern: /^1[3-9]\d{9}$/,
      message: message || '请输入有效的手机号码'
    }),

    number: (message?: string): ValidationRule => ({
      validator: (value: any) => {
        return !isNaN(Number(value))
      },
      message: message || '请输入有效的数字'
    }),

    integer: (message?: string): ValidationRule => ({
      validator: (value: any) => {
        return Number.isInteger(Number(value))
      },
      message: message || '请输入整数'
    }),

    positiveNumber: (message?: string): ValidationRule => ({
      validator: (value: any) => {
        const num = Number(value)
        return !isNaN(num) && num > 0
      },
      message: message || '请输入大于0的数字'
    }),

    custom: (validator: (value: any) => boolean | string, message?: string): ValidationRule => ({
      validator,
      message: message || '验证失败'
    })
  }

  // 常用的表单验证规则组合
  const commonRules = {
    projectName: [
      rules.required('项目名称不能为空'),
      rules.range(1, 255, '项目名称长度在1-255个字符之间')
    ],

    projectDescription: [
      rules.maxLength(1000, '项目描述不能超过1000个字符')
    ],

    subProjectName: [
      rules.required('子项目名称不能为空'),
      rules.range(1, 255, '子项目名称长度在1-255个字符之间')
    ],

    contentValue: [
      rules.required('内容值不能为空'),
      rules.maxLength(2000, '内容值不能超过2000个字符')
    ],

    expiryDays: [
      rules.required('有效天数不能为空'),
      rules.integer('有效天数必须是整数'),
      rules.range(1, 365, '有效天数在1-365天之间')
    ],

    commandText: [
      rules.required('口令内容不能为空'),
      rules.range(1, 500, '口令内容长度在1-500个字符之间')
    ],

    contentTypeName: [
      rules.required('内容类型名称不能为空'),
      rules.range(1, 100, '内容类型名称长度在1-100个字符之间')
    ],

    sortOrder: [
      rules.integer('排序必须是整数'),
      rules.positiveNumber('排序必须大于0')
    ]
  }

  return {
    errors,
    isValidating,
    validateField,
    validateForm,
    clearErrors,
    clearFieldError,
    setFieldError,
    hasFieldError,
    getFieldError,
    hasErrors,
    rules,
    commonRules
  }
}