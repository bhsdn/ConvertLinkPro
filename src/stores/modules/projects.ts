import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost, apiPut, apiDelete } from '@/utils/api'
import type { ProjectStats, CreateProjectDto, UpdateProjectDto, PaginatedResponse } from '@/types'

export const useProjectsStore = defineStore('projects', () => {
  // State
  const projects = ref<ProjectStats[]>([])
  const currentProject = ref<ProjectStats | null>(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref<string | null>(null)

  // 分页和搜索状态
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const searchQuery = ref('')

  // Getters
  const activeProjects = computed(() => projects.value.filter((project) => project.is_active))

  const expiredProjectsCount = computed(
    () => projects.value.filter((project) => project.expired_contents > 0).length,
  )

  const totalSubProjects = computed(() =>
    projects.value.reduce((total, project) => total + project.sub_project_count, 0),
  )

  const projectById = computed(
    () => (id: number) => projects.value.find((project) => project.id === id),
  )

  // Actions
  const fetchProjects = async (params?: { page?: number; limit?: number; search?: string }) => {
    loading.value = true
    error.value = null

    try {
      const queryParams = {
        page: params?.page || pagination.value.page,
        limit: params?.limit || pagination.value.limit,
        search: params?.search || searchQuery.value,
      }

      const response = await apiGet<PaginatedResponse<ProjectStats>>('/projects', queryParams)

      if (response.success && response.data) {
        projects.value = response.data.data
        pagination.value = {
          page: response.data.page,
          limit: response.data.limit,
          total: response.data.total,
          totalPages: response.data.totalPages,
        }
      } else {
        throw new Error(response.error || '获取项目列表失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取项目列表失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取项目列表失败:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchProjectById = async (id: number) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiGet<ProjectStats>(`/projects/${id}`)

      if (response.success && response.data) {
        currentProject.value = response.data

        // 更新列表中的项目信息
        const index = projects.value.findIndex((p) => p.id === id)
        if (index !== -1) {
          projects.value[index] = response.data
        }

        return response.data
      } else {
        throw new Error(response.error || '获取项目详情失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取项目详情失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('获取项目详情失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createProject = async (data: CreateProjectDto) => {
    creating.value = true
    error.value = null

    try {
      const response = await apiPost<ProjectStats>('/projects', data)

      if (response.success && response.data) {
        // 将新项目添加到列表开头
        projects.value.unshift(response.data)
        pagination.value.total += 1

        ElMessage.success('项目创建成功')
        return response.data
      } else {
        throw new Error(response.error || '创建项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('创建项目失败:', err)
      throw err
    } finally {
      creating.value = false
    }
  }

  const updateProject = async (id: number, data: UpdateProjectDto) => {
    updating.value = true
    error.value = null

    try {
      const response = await apiPut<ProjectStats>(`/projects/${id}`, data)

      if (response.success && response.data) {
        // 更新列表中的项目
        const index = projects.value.findIndex((p) => p.id === id)
        if (index !== -1) {
          projects.value[index] = response.data
        }

        // 更新当前项目
        if (currentProject.value?.id === id) {
          currentProject.value = response.data
        }

        ElMessage.success('项目更新成功')
        return response.data
      } else {
        throw new Error(response.error || '更新项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('更新项目失败:', err)
      throw err
    } finally {
      updating.value = false
    }
  }

  const deleteProject = async (id: number) => {
    deleting.value = true
    error.value = null

    try {
      const response = await apiDelete(`/projects/${id}`)

      if (response.success) {
        // 从列表中移除项目
        const index = projects.value.findIndex((p) => p.id === id)
        if (index !== -1) {
          projects.value.splice(index, 1)
          pagination.value.total -= 1
        }

        // 清除当前项目
        if (currentProject.value?.id === id) {
          currentProject.value = null
        }

        ElMessage.success('项目删除成功')
      } else {
        throw new Error(response.error || '删除项目失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除项目失败'
      error.value = errorMessage
      ElMessage.error(errorMessage)
      console.error('删除项目失败:', err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  const searchProjects = async (query: string) => {
    searchQuery.value = query
    pagination.value.page = 1
    await fetchProjects({ search: query, page: 1 })
  }

  const setCurrentProject = (project: ProjectStats | null) => {
    currentProject.value = project
  }

  const clearError = () => {
    error.value = null
  }

  const resetPagination = () => {
    pagination.value = {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    }
  }

  const reset = () => {
    projects.value = []
    currentProject.value = null
    loading.value = false
    creating.value = false
    updating.value = false
    deleting.value = false
    error.value = null
    searchQuery.value = ''
    resetPagination()
  }

  return {
    // State
    projects,
    currentProject,
    loading,
    creating,
    updating,
    deleting,
    error,
    pagination,
    searchQuery,

    // Getters
    activeProjects,
    expiredProjectsCount,
    totalSubProjects,
    projectById,

    // Actions
    fetchProjects,
    fetchProjectById,
    createProject,
    updateProject,
    deleteProject,
    searchProjects,
    setCurrentProject,
    clearError,
    resetPagination,
    reset,
  }
})
