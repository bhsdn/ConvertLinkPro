import { computed } from 'vue'
import { 
  format, 
  formatDistanceToNow, 
  differenceInDays, 
  parseISO, 
  isValid,
  addDays
} from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { ExpiryStatus, ExpiryStatusInfo } from '@/types'

export function useDateFormat() {
  /**
   * 格式化日期
   * @param date 日期字符串或Date对象
   * @param pattern 格式模式
   * @returns 格式化后的日期字符串
   */
  const formatDate = (date: string | Date, pattern = 'yyyy-MM-dd HH:mm') => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date
      if (!isValid(dateObj)) {
        return '无效日期'
      }
      return format(dateObj, pattern, { locale: zhCN })
    } catch {
      return '无效日期'
    }
  }

  /**
   * 格式化为相对时间
   * @param date 日期字符串或Date对象
   * @returns 相对时间字符串
   */
  const formatRelativeTime = (date: string | Date) => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date
      if (!isValid(dateObj)) {
        return '无效日期'
      }
      return formatDistanceToNow(dateObj, { 
        addSuffix: true, 
        locale: zhCN 
      })
    } catch {
      return '无效日期'
    }
  }

  /**
   * 获取友好的更新时间
   * @param date 日期字符串或Date对象
   * @returns 友好的时间字符串
   */
  const getFriendlyDate = (date: string | Date) => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date
      const now = new Date()
      const diffInDays = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60 * 24))
      
      if (diffInDays === 0) {
        return '今天更新'
      } else if (diffInDays === 1) {
        return '昨天更新'
      } else if (diffInDays < 7) {
        return `${diffInDays}天前更新`
      } else if (diffInDays < 30) {
        const weeks = Math.floor(diffInDays / 7)
        return `${weeks}周前更新`
      } else {
        return format(dateObj, 'MM-dd更新', { locale: zhCN })
      }
    } catch {
      return '未知时间'
    }
  }

  /**
   * 获取过期状态信息
   * @param expiryDate 到期日期字符串
   * @returns 过期状态信息
   */
  const getExpiryStatus = (expiryDate: string): ExpiryStatusInfo => {
    try {
      const expiry = parseISO(expiryDate)
      const now = new Date()
      const daysRemaining = differenceInDays(expiry, now)
      
      let status: ExpiryStatus
      let text: string
      let color: string
      
      if (daysRemaining < 0) {
        status = 'expired'
        text = `已过期${Math.abs(daysRemaining)}天`
        color = '#f56c6c'
      } else if (daysRemaining === 0) {
        status = 'warning'
        text = '今天过期'
        color = '#f56c6c'
      } else if (daysRemaining === 1) {
        status = 'warning'
        text = '明天过期'
        color = '#f56c6c'
      } else if (daysRemaining <= 3) {
        status = 'warning'
        text = `${daysRemaining}天后过期`
        color = '#f56c6c'
      } else if (daysRemaining <= 7) {
        status = 'caution'
        text = `${daysRemaining}天后过期`
        color = '#e6a23c'
      } else {
        status = 'normal'
        text = `${daysRemaining}天后过期`
        color = '#67c23a'
      }
      
      return {
        status,
        text,
        color,
        daysRemaining
      }
    } catch {
      return {
        status: 'normal',
        text: '未知状态',
        color: '#909399',
        daysRemaining: 0
      }
    }
  }

  /**
   * 计算到期日期
   * @param days 天数
   * @param startDate 开始日期，默认为今天
   * @returns 到期日期字符串
   */
  const calculateExpiryDate = (days: number, startDate?: Date) => {
    const start = startDate || new Date()
    const expiryDate = addDays(start, days)
    return format(expiryDate, 'yyyy-MM-dd')
  }

  /**
   * 检查是否过期
   * @param expiryDate 到期日期字符串
   * @returns 是否过期
   */
  const isExpired = (expiryDate: string) => {
    try {
      const expiry = parseISO(expiryDate)
      return expiry < new Date()
    } catch {
      return false
    }
  }

  /**
   * 检查是否即将过期
   * @param expiryDate 到期日期字符串
   * @param warningDays 警告天数，默认3天
   * @returns 是否即将过期
   */
  const isExpiringSoon = (expiryDate: string, warningDays = 3) => {
    try {
      const expiry = parseISO(expiryDate)
      const now = new Date()
      const daysRemaining = differenceInDays(expiry, now)
      return daysRemaining >= 0 && daysRemaining <= warningDays
    } catch {
      return false
    }
  }

  /**
   * 获取过期状态的颜色类
   * @param expiryDate 到期日期字符串
   * @returns CSS类名
   */
  const getExpiryColorClass = (expiryDate: string) => {
    const { status } = getExpiryStatus(expiryDate)
    switch (status) {
      case 'expired':
        return 'text-red-600 bg-red-50'
      case 'warning':
        return 'text-red-600 bg-red-50'
      case 'caution':
        return 'text-yellow-600 bg-yellow-50'
      case 'normal':
      default:
        return 'text-green-600 bg-green-50'
    }
  }

  return {
    formatDate,
    formatRelativeTime,
    getFriendlyDate,
    getExpiryStatus,
    calculateExpiryDate,
    isExpired,
    isExpiringSoon,
    getExpiryColorClass
  }
}