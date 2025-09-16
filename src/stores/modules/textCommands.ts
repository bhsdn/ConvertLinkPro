import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'
import type { 
  TextCommand, 
  CreateTextCommandDto, 
  UpdateTextCommandDto,
  ApiResponse,
  PaginatedResponse
} from '@/types'

export const useTextCommandsStore = defineStore('textCommands', () => {
  // State
  const textCommands = ref<TextCommand[]>([])
  const currentTextCommand = ref<TextCommand | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const textCommandsBySubProject = computed(() => (subProjectId: number) =>
    textCommands.value.filter(command => command.sub_project_id === subProjectId)
  )

  const expiredTextCommands = computed(() =>
    textCommands.value.filter(command => {
      return new Date(command.expiry_date) < new Date()
    })
  )

  const expiredTextCommandsCount = computed(() => expiredTextCommands.value.length)

  const urgentTextCommands = computed(() =>
    textCommands.value.filter(command => {
      const now = new Date()
      const expiryDate = new Date(command.expiry_date)
      const diffInDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      return diffInDays <= 3 && diffInDays >= 0
    })
  )

  const textCommandById = computed(() => (id: number) =>
    textCommands.value.find(command => command.id === id)
  )

  const sortedTextCommands = computed(() => (subProjectId: number) => {
    const commands = textCommandsBySubProject.value(subProjectId)
    return [...commands].sort((a, b) => {
      // 按到期时间升序排序
      return new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime()
    })
  })

  // Actions
  const fetchTextCommands = async (params?: {
    sub_project_id?: number
    expired_only?: boolean
    page?: number
    limit?: number
    search?: string
  }) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<PaginatedResponse<TextCommand>>('/text-commands', params)
      
      if (response.success && response.data) {
        if (params?.sub_project_id) {
          // 更新特定子项目的口令
          textCommands.value = textCommands.value.filter(tc => tc.sub_project_id !== params.sub_project_id)
          textCommands.value.push(...response.data.data)
        } else {
          textCommands.value = response.data.data
        }
        return response.data
      } else {
        throw new Error(response.error || '获取文字口令列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取文字口令列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取文字口令列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchTextCommandsBySubProject = async (subProjectId: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<TextCommand[]>(`/text-commands/by-sub-project/${subProjectId}`)
      
      if (response.success && response.data) {
        // 移除旧数据，添加新数据
        textCommands.value = textCommands.value.filter(tc => tc.sub_project_id !== subProjectId)
        textCommands.value.push(...response.data)
        return response.data
      } else {
        throw new Error(response.error || '获取文字口令列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取文字口令列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取文字口令列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchTextCommandById = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<TextCommand>(`/text-commands/${id}`)
      
      if (response.success && response.data) {
        currentTextCommand.value = response.data
        
        // 更新列表中的口令信息
        const index = textCommands.value.findIndex(tc => tc.id === id)
        if (index !== -1) {
          textCommands.value[index] = response.data
        } else {
          textCommands.value.push(response.data)
        }
        
        return response.data
      } else {
        throw new Error(response.error || '获取文字口令详情失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取文字口令详情失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取文字口令详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createTextCommand = async (data: CreateTextCommandDto) => {
    creating.value = true
    error.value = null
    
    try {
      const response = await apiPost<TextCommand>('/text-commands', data)
      
      if (response.success && response.data) {
        textCommands.value.push(response.data)
        ElMessage.success('文字口令创建成功')
        return response.data
      } else {
        throw new Error(response.error || '创建文字口令失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建文字口令失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('创建文字口令失败:', err)
      throw err
    } finally {
      creating.value = false
    }
  }

  const updateTextCommand = async (id: number, data: UpdateTextCommandDto) => {
    updating.value = true
    error.value = null
    
    try {
      const response = await apiPut<TextCommand>(`/text-commands/${id}`, data)
      
      if (response.success && response.data) {
        const index = textCommands.value.findIndex(tc => tc.id === id)
        if (index !== -1) {
          textCommands.value[index] = response.data
        }
        
        if (currentTextCommand.value?.id === id) {
          currentTextCommand.value = response.data
        }
        
        ElMessage.success('文字口令更新成功')
        return response.data
      } else {
        throw new Error(response.error || '更新文字口令失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新文字口令失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新文字口令失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const deleteTextCommand = async (id: number) => {
    deleting.value = true
    error.value = null
    
    try {
      const response = await apiDelete(`/text-commands/${id}`)
      
      if (response.success) {
        const index = textCommands.value.findIndex(tc => tc.id === id)
        if (index !== -1) {
          textCommands.value.splice(index, 1)
        }
        
        if (currentTextCommand.value?.id === id) {
          currentTextCommand.value = null
        }
        
        ElMessage.success('文字口令删除成功')
      } else {
        throw new Error(response.error || '删除文字口令失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除文字口令失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('删除文字口令失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const batchDeleteExpired = async (expiredCommands?: TextCommand[]) => {
    const commandsToDelete = expiredCommands || expiredTextCommands.value
    
    if (commandsToDelete.length === 0) {
      ElMessage.info('没有过期的文字口令')
      return
    }

    deleting.value = true
    error.value = null
    
    try {
      const deletePromises = commandsToDelete.map(command => 
        apiDelete(`/text-commands/${command.id}`)
      )
      
      await Promise.all(deletePromises)
      
      // 从列表中移除已删除的口令
      const deletedIds = commandsToDelete.map(c => c.id)
      textCommands.value = textCommands.value.filter(tc => !deletedIds.includes(tc.id))
      
      ElMessage.success(`成功删除 ${deletedIds.length} 个过期口令`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '批量删除失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('批量删除失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      ElMessage.success('口令已复制到剪贴板')
    } catch (error) {
      // 降级方案
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand('copy')
        ElMessage.success('口令已复制到剪贴板')
      } catch (err) {
        ElMessage.error('复制失败')
      }
      document.body.removeChild(textArea)
    }
  }

  const setCurrentTextCommand = (textCommand: TextCommand | null) => {
    currentTextCommand.value = textCommand
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    textCommands.value = []
    currentTextCommand.value = null
    loading.value = false
    creating.value = false
    updating.value = false
    deleting.value = false
    error.value = null
  }

  return {
    // State
    textCommands,
    currentTextCommand,
    loading,
    creating,
    updating,
    deleting,
    error,
    
    // Getters
    textCommandsBySubProject,
    expiredTextCommands,
    expiredTextCommandsCount,
    urgentTextCommands,
    textCommandById,
    sortedTextCommands,
    
    // Actions
    fetchTextCommands,
    fetchTextCommandsBySubProject,
    fetchTextCommandById,
    createTextCommand,
    updateTextCommand,
    deleteTextCommand,
    batchDeleteExpired,
    copyToClipboard,
    setCurrentTextCommand,
    clearError,
    reset
  }
})