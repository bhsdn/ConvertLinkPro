import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'
import type { 
  SubProjectContent, 
  CreateSubProjectContentDto, 
  UpdateSubProjectContentDto,
  ApiResponse,
  PaginatedResponse
} from '@/types'

export const useContentsStore = defineStore('contents', () => {
  // State
  const contents = ref<SubProjectContent[]>([])
  const currentContent = ref<SubProjectContent | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const contentsBySubProject = computed(() => (subProjectId: number) =>
    contents.value.filter(content => content.sub_project_id === subProjectId)
  )

  const expiredContents = computed(() =>
    contents.value.filter(content => {
      if (!content.expiry_date) return false
      return new Date(content.expiry_date) < new Date()
    })
  )

  const expiredContentsCount = computed(() => expiredContents.value.length)

  const contentsByType = computed(() => (contentTypeId: number) =>
    contents.value.filter(content => content.content_type_id === contentTypeId)
  )

  const contentById = computed(() => (id: number) =>
    contents.value.find(content => content.id === id)
  )

  // Actions
  const fetchContents = async (params?: {
    sub_project_id?: number
    content_type_id?: number
    expired_only?: boolean
    page?: number
    limit?: number
    search?: string
  }) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<PaginatedResponse<SubProjectContent>>('/contents', params)
      
      if (response.success && response.data) {
        if (params?.sub_project_id) {
          // 更新特定子项目的内容
          contents.value = contents.value.filter(c => c.sub_project_id !== params.sub_project_id)
          contents.value.push(...response.data.data)
        } else {
          contents.value = response.data.data
        }
        return response.data
      } else {
        throw new Error(response.error || '获取内容列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取内容列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取内容列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchContentsBySubProject = async (subProjectId: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<SubProjectContent[]>(`/contents/by-sub-project/${subProjectId}`)
      
      if (response.success && response.data) {
        // 移除旧数据，添加新数据
        contents.value = contents.value.filter(c => c.sub_project_id !== subProjectId)
        contents.value.push(...response.data)
        return response.data
      } else {
        throw new Error(response.error || '获取内容列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取内容列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取内容列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchContentById = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<SubProjectContent>(`/contents/${id}`)
      
      if (response.success && response.data) {
        currentContent.value = response.data
        
        // 更新列表中的内容信息
        const index = contents.value.findIndex(c => c.id === id)
        if (index !== -1) {
          contents.value[index] = response.data
        } else {
          contents.value.push(response.data)
        }
        
        return response.data
      } else {
        throw new Error(response.error || '获取内容详情失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取内容详情失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取内容详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createContent = async (data: CreateSubProjectContentDto) => {
    creating.value = true
    error.value = null
    
    try {
      const response = await apiPost<SubProjectContent>('/contents', data)
      
      if (response.success && response.data) {
        contents.value.push(response.data)
        ElMessage.success('内容创建成功')
        return response.data
      } else {
        throw new Error(response.error || '创建内容失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建内容失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('创建内容失败:', err)
      throw err
    } finally {
      creating.value = false
    }
  }

  const updateContent = async (id: number, data: UpdateSubProjectContentDto) => {
    updating.value = true
    error.value = null
    
    try {
      const response = await apiPut<SubProjectContent>(`/contents/${id}`, data)
      
      if (response.success && response.data) {
        const index = contents.value.findIndex(c => c.id === id)
        if (index !== -1) {
          contents.value[index] = response.data
        }
        
        if (currentContent.value?.id === id) {
          currentContent.value = response.data
        }
        
        ElMessage.success('内容更新成功')
        return response.data
      } else {
        throw new Error(response.error || '更新内容失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新内容失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新内容失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const deleteContent = async (id: number) => {
    deleting.value = true
    error.value = null
    
    try {
      const response = await apiDelete(`/contents/${id}`)
      
      if (response.success) {
        const index = contents.value.findIndex(c => c.id === id)
        if (index !== -1) {
          contents.value.splice(index, 1)
        }
        
        if (currentContent.value?.id === id) {
          currentContent.value = null
        }
        
        ElMessage.success('内容删除成功')
      } else {
        throw new Error(response.error || '删除内容失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除内容失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('删除内容失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const batchDeleteExpired = async () => {
    if (expiredContents.value.length === 0) {
      ElMessage.info('没有过期的内容')
      return
    }

    deleting.value = true
    error.value = null
    
    try {
      const deletePromises = expiredContents.value.map(content => 
        apiDelete(`/contents/${content.id}`)
      )
      
      await Promise.all(deletePromises)
      
      // 从列表中移除已删除的内容
      const expiredIds = expiredContents.value.map(c => c.id)
      contents.value = contents.value.filter(c => !expiredIds.includes(c.id))
      
      ElMessage.success(`成功删除 ${expiredIds.length} 个过期内容`)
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

  const setCurrentContent = (content: SubProjectContent | null) => {
    currentContent.value = content
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    contents.value = []
    currentContent.value = null
    loading.value = false
    creating.value = false
    updating.value = false
    deleting.value = false
    error.value = null
  }

  return {
    // State
    contents,
    currentContent,
    loading,
    creating,
    updating,
    deleting,
    error,
    
    // Getters
    contentsBySubProject,
    expiredContents,
    expiredContentsCount,
    contentsByType,
    contentById,
    
    // Actions
    fetchContents,
    fetchContentsBySubProject,
    fetchContentById,
    createContent,
    updateContent,
    deleteContent,
    batchDeleteExpired,
    setCurrentContent,
    clearError,
    reset
  }
})