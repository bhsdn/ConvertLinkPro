import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useContentsStore } from '@/stores/modules/contents'
import type { SubProjectContent, CreateContentDto, UpdateContentDto, ContentType } from '@/types'

export function useContents(subProjectId?: string) {
  const store = useContentsStore()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 当前子项目的内容列表
  const contents = computed(() => {
    if (subProjectId) {
      return store.contents.filter(content => content.subProjectId === subProjectId)
    }
    return store.contents
  })

  // 按内容类型分组的内容
  const contentsByType = computed(() => {
    const grouped: Record<string, SubProjectContent[]> = {}
    contents.value.forEach(content => {
      const typeId = content.contentTypeId
      if (!grouped[typeId]) {
        grouped[typeId] = []
      }
      grouped[typeId].push(content)
    })
    return grouped
  })

  // 监听子项目ID变化，重新加载数据
  watch(() => subProjectId, async (newSubProjectId) => {
    if (newSubProjectId) {
      await loadContents(newSubProjectId)
    }
  }, { immediate: true })

  // 加载内容列表
  const loadContents = async (spId?: string) => {
    const targetSubProjectId = spId || subProjectId
    if (!targetSubProjectId) return

    loading.value = true
    error.value = null
    
    try {
      await store.fetchContents(targetSubProjectId)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载内容失败'
      ElMessage.error(error.value)
    } finally {
      loading.value = false
    }
  }

  // 创建内容
  const createContent = async (data: CreateContentDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.createContent(data)
      ElMessage.success('内容创建成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建内容失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 批量创建内容
  const createBatchContents = async (contents: CreateContentDto[]) => {
    loading.value = true
    error.value = null

    try {
      const results = await store.createBatchContents(contents)
      ElMessage.success(`成功创建 ${results.length} 条内容`)
      return results
    } catch (err) {
      error.value = err instanceof Error ? err.message : '批量创建内容失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 更新内容
  const updateContent = async (id: string, data: UpdateContentDto) => {
    loading.value = true
    error.value = null

    try {
      const result = await store.updateContent(id, data)
      ElMessage.success('内容更新成功')
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '更新内容失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 删除内容
  const deleteContent = async (id: string) => {
    try {
      await ElMessageBox.confirm(
        '确定要删除这条内容吗？此操作不可撤销。',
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

      await store.deleteContent(id)
      ElMessage.success('内容删除成功')
    } catch (err) {
      if (err === 'cancel') return
      
      error.value = err instanceof Error ? err.message : '删除内容失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 批量删除内容
  const deleteBatchContents = async (ids: string[]) => {
    try {
      await ElMessageBox.confirm(
        `确定要删除选中的 ${ids.length} 条内容吗？此操作不可撤销。`,
        '确认批量删除',
        {
          confirmButtonText: '确认删除',
          cancelButtonText: '取消',
          type: 'warning',
          confirmButtonClass: 'el-button--danger'
        }
      )

      loading.value = true
      error.value = null

      await store.deleteBatchContents(ids)
      ElMessage.success(`成功删除 ${ids.length} 条内容`)
    } catch (err) {
      if (err === 'cancel') return
      
      error.value = err instanceof Error ? err.message : '批量删除内容失败'
      ElMessage.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  // 获取单个内容
  const getContent = (id: string) => {
    return store.contents.find(content => content.id === id)
  }

  // 根据内容类型获取内容
  const getContentsByType = (contentTypeId: string) => {
    return contents.value.filter(content => content.contentTypeId === contentTypeId)
  }

  // 搜索内容
  const searchContents = (keyword: string) => {
    if (!keyword.trim()) return contents.value
    
    const lowerKeyword = keyword.toLowerCase()
    return contents.value.filter(content => 
      content.value.toLowerCase().includes(lowerKeyword) ||
      content.contentType?.name.toLowerCase().includes(lowerKeyword)
    )
  }

  // 验证内容值
  const validateContentValue = (value: string, contentType: ContentType): string | null => {
    if (!value.trim()) {
      return '内容不能为空'
    }

    const config = contentType.fieldConfig

    // 验证最小长度
    if (config.minLength && value.length < config.minLength) {
      return `内容长度不能少于 ${config.minLength} 个字符`
    }

    // 验证最大长度
    if (config.maxLength && value.length > config.maxLength) {
      return `内容长度不能超过 ${config.maxLength} 个字符`
    }

    // 验证正则表达式
    if (config.pattern) {
      const regex = new RegExp(config.pattern)
      if (!regex.test(value)) {
        return config.patternMessage || '内容格式不正确'
      }
    }

    return null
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
    contents,
    contentsByType,
    
    // 方法
    loadContents,
    createContent,
    createBatchContents,
    updateContent,
    deleteContent,
    deleteBatchContents,
    getContent,
    getContentsByType,
    searchContents,
    validateContentValue,
    resetState
  }
}