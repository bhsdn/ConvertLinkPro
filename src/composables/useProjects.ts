import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectsStore } from '@/stores'
import { useDateFormat } from './useDateFormat'
import type { ProjectStats, CreateProjectDto, UpdateProjectDto } from '@/types'

export function useProjects() {
  const store = useProjectsStore()
  const router = useRouter()
  const { getFriendlyDate } = useDateFormat()

  // 状态
  const projects = computed(() => store.projects)
  const currentProject = computed(() => store.currentProject)
  const loading = computed(() => store.loading)
  const creating = computed(() => store.creating)
  const updating = computed(() => store.updating)
  const deleting = computed(() => store.deleting)
  const error = computed(() => store.error)
  const pagination = computed(() => store.pagination)
  const searchQuery = computed(() => store.searchQuery)

  // 派生状态
  const activeProjects = computed(() => store.activeProjects)
  const expiredProjectsCount = computed(() => store.expiredProjectsCount)
  const totalSubProjects = computed(() => store.totalSubProjects)

  // 项目统计信息
  const projectStats = computed(() => ({
    total: projects.value.length,
    active: activeProjects.value.length,
    withExpiredContent: expiredProjectsCount.value,
    totalSubProjects: totalSubProjects.value
  }))

  // 格式化项目列表（添加友好时间）
  const formattedProjects = computed(() => 
    projects.value.map(project => ({
      ...project,
      friendlyUpdatedAt: getFriendlyDate(project.updated_at),
      hasExpiredContent: project.expired_contents > 0,
      isEmpty: project.sub_project_count === 0
    }))
  )

  // Actions
  const fetchProjects = async (params?: {
    page?: number
    limit?: number
    search?: string
  }) => {
    return await store.fetchProjects(params)
  }

  const fetchProjectById = async (id: number) => {
    return await store.fetchProjectById(id)
  }

  const createProject = async (data: CreateProjectDto) => {
    return await store.createProject(data)
  }

  const createProjectAndNavigate = async (data: CreateProjectDto) => {
    try {
      const project = await store.createProject(data)
      router.push(`/projects/${project.id}`)
      return project
    } catch (error) {
      throw error
    }
  }

  const updateProject = async (id: number, data: UpdateProjectDto) => {
    return await store.updateProject(id, data)
  }

  const deleteProject = async (id: number) => {
    await store.deleteProject(id)
  }

  const deleteProjectWithConfirm = async (project: ProjectStats) => {
    if (confirm(`确定要删除项目"${project.name}"吗？删除后将无法恢复。`)) {
      await deleteProject(project.id)
      return true
    }
    return false
  }

  const searchProjects = async (query: string) => {
    return await store.searchProjects(query)
  }

  const goToProject = (id: number) => {
    router.push(`/projects/${id}`)
  }

  const goToProjectEdit = (id: number) => {
    router.push(`/projects/${id}/edit`)
  }

  const setCurrentProject = (project: ProjectStats | null) => {
    store.setCurrentProject(project)
  }

  const clearError = () => {
    store.clearError()
  }

  const refreshProjects = async () => {
    return await fetchProjects({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value
    })
  }

  const loadMoreProjects = async () => {
    if (pagination.value.page < pagination.value.totalPages) {
      return await fetchProjects({
        page: pagination.value.page + 1,
        limit: pagination.value.limit,
        search: searchQuery.value
      })
    }
  }

  const resetPagination = () => {
    store.resetPagination()
  }

  const reset = () => {
    store.reset()
  }

  // 工具函数
  const getProjectById = (id: number) => {
    return store.projectById(id)
  }

  const isProjectEmpty = (project: ProjectStats) => {
    return project.sub_project_count === 0
  }

  const hasExpiredContent = (project: ProjectStats) => {
    return project.expired_contents > 0
  }

  const getProjectHealthStatus = (project: ProjectStats) => {
    if (project.expired_contents > 0) {
      return {
        status: 'warning',
        text: `${project.expired_contents}个内容已过期`,
        color: 'danger'
      }
    }
    if (project.sub_project_count === 0) {
      return {
        status: 'empty',
        text: '暂无子项目',
        color: 'info'
      }
    }
    return {
      status: 'healthy',
      text: '状态良好',
      color: 'success'
    }
  }

  // 批量操作
  const batchDeleteProjects = async (projectIds: number[]) => {
    const promises = projectIds.map(id => deleteProject(id))
    return await Promise.all(promises)
  }

  return {
    // 状态
    projects,
    currentProject,
    loading,
    creating,
    updating,
    deleting,
    error,
    pagination,
    searchQuery,
    
    // 派生状态
    activeProjects,
    expiredProjectsCount,
    totalSubProjects,
    projectStats,
    formattedProjects,
    
    // Actions
    fetchProjects,
    fetchProjectById,
    createProject,
    createProjectAndNavigate,
    updateProject,
    deleteProject,
    deleteProjectWithConfirm,
    searchProjects,
    goToProject,
    goToProjectEdit,
    setCurrentProject,
    clearError,
    refreshProjects,
    loadMoreProjects,
    resetPagination,
    reset,
    
    // 工具函数
    getProjectById,
    isProjectEmpty,
    hasExpiredContent,
    getProjectHealthStatus,
    batchDeleteProjects
  }
}