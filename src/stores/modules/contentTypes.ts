import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'
import type { 
  ContentType, 
  CreateContentTypeDto, 
  UpdateContentTypeDto,
  ApiResponse
} from '@/types'

export const useContentTypesStore = defineStore('contentTypes', () => {
  // State
  const contentTypes = ref<ContentType[]>([])
  const currentContentType = ref<ContentType | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const systemContentTypes = computed(() =>
    contentTypes.value.filter(type => type.is_system)
  )

  const customContentTypes = computed(() =>
    contentTypes.value.filter(type => !type.is_system)
  )

  const contentTypesWithExpiry = computed(() =>
    contentTypes.value.filter(type => type.has_expiry)
  )

  const contentTypeById = computed(() => (id: number) =>
    contentTypes.value.find(type => type.id === id)
  )

  const contentTypesByFieldType = computed(() => (fieldType: string) =>
    contentTypes.value.filter(type => type.field_type === fieldType)
  )

  // Actions
  const fetchContentTypes = async () => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<ContentType[]>('/content-types')
      
      if (response.success && response.data) {
        contentTypes.value = response.data
        return response.data
      } else {
        throw new Error(response.error || '获取内容类型列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取内容类型列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取内容类型列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchContentTypeById = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<ContentType>(`/content-types/${id}`)
      
      if (response.success && response.data) {
        currentContentType.value = response.data
        
        // 更新列表中的类型信息
        const index = contentTypes.value.findIndex(type => type.id === id)
        if (index !== -1) {
          contentTypes.value[index] = response.data
        } else {
          contentTypes.value.push(response.data)
        }
        
        return response.data
      } else {
        throw new Error(response.error || '获取内容类型详情失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取内容类型详情失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取内容类型详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createContentType = async (data: CreateContentTypeDto) => {
    creating.value = true
    error.value = null
    
    try {
      const response = await apiPost<ContentType>('/content-types', data)
      
      if (response.success && response.data) {
        contentTypes.value.push(response.data)
        ElMessage.success('内容类型创建成功')
        return response.data
      } else {
        throw new Error(response.error || '创建内容类型失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建内容类型失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('创建内容类型失败:', err)
      throw err
    } finally {
      creating.value = false
    }
  }

  const updateContentType = async (id: number, data: UpdateContentTypeDto) => {
    updating.value = true
    error.value = null
    
    try {
      const response = await apiPut<ContentType>(`/content-types/${id}`, data)
      
      if (response.success && response.data) {
        const index = contentTypes.value.findIndex(type => type.id === id)
        if (index !== -1) {
          contentTypes.value[index] = response.data
        }
        
        if (currentContentType.value?.id === id) {
          currentContentType.value = response.data
        }
        
        ElMessage.success('内容类型更新成功')
        return response.data
      } else {
        throw new Error(response.error || '更新内容类型失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新内容类型失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新内容类型失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const deleteContentType = async (id: number) => {
    deleting.value = true
    error.value = null
    
    try {
      const response = await apiDelete(`/content-types/${id}`)
      
      if (response.success) {
        const index = contentTypes.value.findIndex(type => type.id === id)
        if (index !== -1) {
          contentTypes.value.splice(index, 1)
        }
        
        if (currentContentType.value?.id === id) {
          currentContentType.value = null
        }
        
        ElMessage.success('内容类型删除成功')
      } else {
        throw new Error(response.error || '删除内容类型失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除内容类型失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('删除内容类型失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const setCurrentContentType = (contentType: ContentType | null) => {
    currentContentType.value = contentType
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    contentTypes.value = []
    currentContentType.value = null
    loading.value = false
    creating.value = false
    updating.value = false
    deleting.value = false
    error.value = null
  }

  return {
    // State
    contentTypes,
    currentContentType,
    loading,
    creating,
    updating,
    deleting,
    error,
    
    // Getters
    systemContentTypes,
    customContentTypes,
    contentTypesWithExpiry,
    contentTypeById,
    contentTypesByFieldType,
    
    // Actions
    fetchContentTypes,
    fetchContentTypeById,
    createContentType,
    updateContentType,
    deleteContentType,
    setCurrentContentType,
    clearError,
    reset
  }
})