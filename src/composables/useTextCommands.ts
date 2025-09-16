import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useTextCommandsStore } from '@/stores/modules/textCommands'
import type { TextCommand, CreateTextCommandDto, UpdateTextCommandDto } from '@/types'

export function useTextCommands(subProjectId?: string) {
  const store = useTextCommandsStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 当前子项目的文字口令列表
  const textCommands = computed(() => {
    if (subProjectId) {
      return store.textCommands.filter(cmd => cmd.subProjectId === subProjectId)
    }
    return store.textCommands
  })

  // 有效的文字口令（未过期且未被删除）
  const validTextCommands = computed(() => {
    return textCommands.value.filter(cmd => !cmd.isDeleted && cmd.expiryStatus !== 'expired')
  })

  // 过期的文字口令
  const expiredTextCommands = computed(() => {
    return textCommands.value.filter(cmd => !cmd.isDeleted && cmd.expiryStatus === 'expired')
  })

  // 即将过期的文字口令（24小时内过期）
  const soonToExpireTextCommands = computed(() => {
    return textCommands.value.filter(cmd => !cmd.isDeleted && cmd.expiryStatus === 'warning')
  })

  // 监听子项目ID变化，重新加载数据
  watch(() => subProjectId, async (newSubProjectId) => {
    if (newSubProjectId) {
      await loadTextCommands(newSubProjectId)
    }
  }, { immediate: true })

  // 加载文字口令列表
  const loadTextCommands = async (spId?: string) => {
    const targetSubProjectId = spId || subProjectId
    if (!targetSubProjectId) return

    loading.value = true
    error.value = null
    
    try {
      await store.fetchTextCommands(targetSubProjectId)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载文字口令失败'
      ElMessage.error(error.value)
    } finally {
      loading.value = false
    }
  }

  // 创建文字口令
  const createTextCommand = async (data: CreateTextCommandDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.createTextCommand(data)
      ElMessage.success('文字口令创建成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建文字口令失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新文字口令
  const updateTextCommand = async (id: string, data: UpdateTextCommandDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.updateTextCommand(id, data)
      ElMessage.success('文字口令更新成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新文字口令失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除文字口令
  const deleteTextCommand = async (id: string) => {
    try {
      await ElMessageBox.confirm(
        '确定要删除这个文字口令吗？此操作不可撤销。',
        '确认删除',
        {
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          type: 'warning',
          confirmButtonClass: 'el-button--danger'
        }
      )

      loading.value = true
      error.value = null

      await store.deleteTextCommand(id)
      ElMessage.success('文字口令删除成功')
    } catch (err) {
      if (err === 'cancel') return
      
      error.value = err instanceof Error ? err.message : '删除文字口令失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 复制文字口令到剪贴板
  const copyTextCommand = async (textCommand: TextCommand) => {
    try {
      await navigator.clipboard.writeText(textCommand.command)
      ElMessage.success('文字口令已复制到剪贴板')
    } catch (err) {
      // 降级到手动选择复制
      const textArea = document.createElement('textarea')
      textArea.value = textCommand.command
      document.body.appendChild(textArea)
      textArea.select()
      
      try {
        document.execCommand('copy')
        ElMessage.success('文字口令已复制到剪贴板')
      } catch (fallbackErr) {
        ElMessage.error('复制失败，请手动复制')
      } finally {
        document.body.removeChild(textArea)
      }
    }
  }

  // 批量复制所有有效文字口令
  const copyAllValidCommands = async () => {
    const commands = validTextCommands.value.map(cmd => cmd.command).join('\n')
    
    if (!commands) {
      ElMessage.warning('没有有效的文字口令可复制')
      return
    }

    try {
      await navigator.clipboard.writeText(commands)
      ElMessage.success(`已复制 ${validTextCommands.value.length} 个文字口令到剪贴板`)
    } catch (err) {
      ElMessage.error('复制失败，请手动复制')
    }
  }

  // 获取单个文字口令
  const getTextCommand = (id: string) => {
    return store.textCommands.find(cmd => cmd.id === id)
  }

  // 搜索文字口令
  const searchTextCommands = (keyword: string) => {
    if (!keyword.trim()) return textCommands.value
    
    const lowerKeyword = keyword.toLowerCase()
    return textCommands.value.filter(cmd => 
      cmd.command.toLowerCase().includes(lowerKeyword) ||
      cmd.description?.toLowerCase().includes(lowerKeyword)
    )
  }

  // 按状态筛选文字口令
  const filterByStatus = (status: 'all' | 'valid' | 'expired' | 'warning') => {
    switch (status) {
      case 'valid':
        return validTextCommands.value
      case 'expired':
        return expiredTextCommands.value
      case 'warning':
        return soonToExpireTextCommands.value
      default:
        return textCommands.value.filter(cmd => !cmd.isDeleted)
    }
  }

  // 验证文字口令格式
  const validateCommand = (command: string): string | null => {
    if (!command.trim()) {
      return '文字口令不能为空'
    }

    if (command.length < 2) {
      return '文字口令长度不能少于2个字符'
    }

    if (command.length > 100) {
      return '文字口令长度不能超过100个字符'
    }

    // 检查是否包含特殊字符
    const invalidChars = /[<>]/
    if (invalidChars.test(command)) {
      return '文字口令不能包含 < 或 > 字符'
    }

    return null
  }

  // 检查文字口令是否重复
  const checkCommandDuplicate = (command: string, excludeId?: string) => {
    return textCommands.value.some(cmd => 
      cmd.command === command && 
      cmd.id !== excludeId && 
      !cmd.isDeleted
    )
  }

  // 重置状态
  const resetState = () => {
    error.value = null
    loading.value = false
  }

  return {
    // 状态
    loading,
    error,
    textCommands,
    validTextCommands,
    expiredTextCommands,
    soonToExpireTextCommands,
    
    // 方法
    loadTextCommands,
    createTextCommand,
    updateTextCommand,
    deleteTextCommand,
    copyTextCommand,
    copyAllValidCommands,
    getTextCommand,
    searchTextCommands,
    filterByStatus,
    validateCommand,
    checkCommandDuplicate,
    resetState
  }
}