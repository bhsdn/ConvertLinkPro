import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'
import type { 
  SubProjectStats, 
  CreateSubProjectDto, 
  UpdateSubProjectDto,
  ApiResponse
} from '@/types'

export const useSubProjectsStore = defineStore('subProjects', () => {
  // State
  const subProjects = ref<SubProjectStats[]>([])
  const currentSubProject = ref<SubProjectStats | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const subProjectsByProject = computed(() => (projectId: number) =>
    subProjects.value.filter(sp => sp.project_id === projectId)
  )

  const sortedSubProjects = computed(() => (projectId: number) => {
    const filtered = subProjectsByProject.value(projectId)
    return [...filtered].sort((a, b) => {
      if (a.sort_order === b.sort_order) {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      }
      return a.sort_order - b.sort_order
    })
  })

  const subProjectById = computed(() => (id: number) =>
    subProjects.value.find(sp => sp.id === id)
  )

  const expiredSubProjectsCount = computed(() =>
    subProjects.value.filter(sp => sp.expired_count > 0).length
  )

  // Actions
  const fetchSubProjects = async (projectId?: number) => {
    loading.value = true
    error.value = null
    
    try {
      const params = projectId ? { project_id: projectId } : {}
      const response = await apiGet<SubProjectStats[]>('/sub-projects', params)
      
      if (response.success && response.data) {
        if (projectId) {
          // 更新特定项目的子项目
          subProjects.value = subProjects.value.filter(sp => sp.project_id !== projectId)
          subProjects.value.push(...response.data)
        } else {
          subProjects.value = response.data
        }
      } else {
        throw new Error(response.error || '获取子项目列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取子项目列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取子项目列表失败:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchSubProjectsByProject = async (projectId: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<SubProjectStats[]>(`/sub-projects/by-project/${projectId}`)
      
      if (response.success && response.data) {
        // 移除旧数据，添加新数据
        subProjects.value = subProjects.value.filter(sp => sp.project_id !== projectId)
        subProjects.value.push(...response.data)
        return response.data
      } else {
        throw new Error(response.error || '获取子项目列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取子项目列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取子项目列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchSubProjectById = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await apiGet<SubProjectStats>(`/sub-projects/${id}`)
      
      if (response.success && response.data) {
        currentSubProject.value = response.data
        
        // 更新列表中的子项目信息
        const index = subProjects.value.findIndex(sp => sp.id === id)
        if (index !== -1) {
          subProjects.value[index] = response.data
        } else {
          subProjects.value.push(response.data)
        }
        
        return response.data
      } else {
        throw new Error(response.error || '获取子项目详情失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取子项目详情失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取子项目详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createSubProject = async (data: CreateSubProjectDto) => {
    creating.value = true
    error.value = null
    
    try {
      const response = await apiPost<SubProjectStats>('/sub-projects', data)
      
      if (response.success && response.data) {
        subProjects.value.push(response.data)
        ElMessage.success('子项目创建成功')
        return response.data
      } else {
        throw new Error(response.error || '创建子项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建子项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('创建子项目失败:', err)
      throw err
    } finally {
      creating.value = false
    }
  }

  const updateSubProject = async (id: number, data: UpdateSubProjectDto) => {
    updating.value = true
    error.value = null
    
    try {
      const response = await apiPut<SubProjectStats>(`/sub-projects/${id}`, data)
      
      if (response.success && response.data) {
        const index = subProjects.value.findIndex(sp => sp.id === id)
        if (index !== -1) {
          subProjects.value[index] = response.data
        }
        
        if (currentSubProject.value?.id === id) {
          currentSubProject.value = response.data
        }
        
        ElMessage.success('子项目更新成功')
        return response.data
      } else {
        throw new Error(response.error || '更新子项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新子项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新子项目失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const deleteSubProject = async (id: number) => {
    deleting.value = true
    error.value = null
    
    try {
      const response = await apiDelete(`/sub-projects/${id}`)
      
      if (response.success) {
        const index = subProjects.value.findIndex(sp => sp.id === id)
        if (index !== -1) {
          subProjects.value.splice(index, 1)
        }
        
        if (currentSubProject.value?.id === id) {
          currentSubProject.value = null
        }
        
        ElMessage.success('子项目删除成功')
      } else {
        throw new Error(response.error || '删除子项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除子项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('删除子项目失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const updateSortOrder = async (id: number, newSortOrder: number) => {
    updating.value = true
    error.value = null
    
    try {
      const response = await apiPut<SubProjectStats>(`/sub-projects/${id}`, {
        sort_order: newSortOrder
      })
      
      if (response.success && response.data) {
        const index = subProjects.value.findIndex(sp => sp.id === id)
        if (index !== -1) {
          subProjects.value[index] = response.data
        }
        return response.data
      } else {
        throw new Error(response.error || '更新排序失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新排序失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新排序失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const moveUp = async (subProject: SubProjectStats) => {
    const projectSubProjects = sortedSubProjects.value(subProject.project_id)
    const currentIndex = projectSubProjects.findIndex(sp => sp.id === subProject.id)
    
    if (currentIndex > 0) {
      const targetSubProject = projectSubProjects[currentIndex - 1]
      const tempSort = subProject.sort_order
      
      try {
        await Promise.all([
          updateSortOrder(subProject.id, targetSubProject.sort_order),
          updateSortOrder(targetSubProject.id, tempSort)
        ])
      } catch (err) {
        console.error('移动失败:', err)
      }
    }
  }

  const moveDown = async (subProject: SubProjectStats) => {
    const projectSubProjects = sortedSubProjects.value(subProject.project_id)
    const currentIndex = projectSubProjects.findIndex(sp => sp.id === subProject.id)
    
    if (currentIndex < projectSubProjects.length - 1) {
      const targetSubProject = projectSubProjects[currentIndex + 1]
      const tempSort = subProject.sort_order
      
      try {
        await Promise.all([
          updateSortOrder(subProject.id, targetSubProject.sort_order),
          updateSortOrder(targetSubProject.id, tempSort)
        ])
      } catch (err) {
        console.error('移动失败:', err)
      }
    }
  }

  const setCurrentSubProject = (subProject: SubProjectStats | null) => {
    currentSubProject.value = subProject
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    subProjects.value = []
    currentSubProject.value = null
    loading.value = false
    creating.value = false
    updating.value = false
    deleting.value = false
    error.value = null
  }

  return {
    // State
    subProjects,
    currentSubProject,
    loading,
    creating,
    updating,
    deleting,
    error,
    
    // Getters
    subProjectsByProject,
    sortedSubProjects,
    subProjectById,
    expiredSubProjectsCount,
    
    // Actions
    fetchSubProjects,
    fetchSubProjectsByProject,
    fetchSubProjectById,
    createSubProject,
    updateSubProject,
    deleteSubProject,
    updateSortOrder,
    moveUp,
    moveDown,
    setCurrentSubProject,
    clearError,
    reset
  }
})