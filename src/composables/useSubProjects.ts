import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSubProjectsStore } from '@/stores/modules/subProjects'
import type { SubProject, CreateSubProjectDto, UpdateSubProjectDto } from '@/types'

export function useSubProjects(projectId?: string) {
  const store = useSubProjectsStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 当前项目的子项目列表
  const subProjects = computed(() => {
    if (projectId) {
      return store.subProjects.filter(sp => sp.projectId === projectId)
    }
    return store.subProjects
  })

  // 排序后的子项目列表
  const sortedSubProjects = computed(() => {
    return [...subProjects.value].sort((a, b) => a.sortOrder - b.sortOrder)
  })

  // 监听项目ID变化，重新加载数据
  watch(() => projectId, async (newProjectId) => {
    if (newProjectId) {
      await loadSubProjects(newProjectId)
    }
  }, { immediate: true })

  // 加载子项目列表
  const loadSubProjects = async (pId?: string) => {
    const targetProjectId = pId || projectId
    if (!targetProjectId) return

    loading.value = true
    error.value = null
    
    try {
      await store.fetchSubProjects(targetProjectId)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载子项目失败'
      ElMessage.error(error.value)
    } finally {
      loading.value = false
    }
  }

  // 创建子项目
  const createSubProject = async (data: CreateSubProjectDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.createSubProject(data)
      ElMessage.success('子项目创建成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建子项目失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新子项目
  const updateSubProject = async (id: string, data: UpdateSubProjectDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.updateSubProject(id, data)
      ElMessage.success('子项目更新成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新子项目失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除子项目
  const deleteSubProject = async (id: string) => {
    try {
      await ElMessageBox.confirm(
        '删除子项目将同时删除其下所有内容，此操作不可撤销，是否继续？',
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

      await store.deleteSubProject(id)
      ElMessage.success('子项目删除成功')
    } catch (err) {
      if (err === 'cancel') return
      
      error.value = err instanceof Error ? err.message : '删除子项目失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新排序
  const updateSortOrder = async (items: { id: string; sortOrder: number }[]) => {
    loading.value = true
    error.value = null

    try {
      await store.updateSortOrder(items)
      ElMessage.success('排序更新成功')
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新排序失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取单个子项目
  const getSubProject = (id: string) => {
    return store.subProjects.find(sp => sp.id === id)
  }

  // 获取下一个排序值
  const getNextSortOrder = () => {
    if (subProjects.value.length === 0) return 1
    return Math.max(...subProjects.value.map(sp => sp.sortOrder)) + 1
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
    subProjects,
    sortedSubProjects,
    
    // 方法
    loadSubProjects,
    createSubProject,
    updateSubProject,
    deleteSubProject,
    updateSortOrder,
    getSubProject,
    getNextSortOrder,
    resetState
  }
}