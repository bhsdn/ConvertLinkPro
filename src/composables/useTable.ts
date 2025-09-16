import { ref, reactive, computed } from 'vue'
import type { TableColumnCtx } from 'element-plus'

export interface TableColumn {
  prop: string
  label: string
  width?: string | number
  minWidth?: string | number
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean | 'custom'
  filterable?: boolean
  formatter?: (row: any, column: TableColumnCtx<any>, cellValue: any, index: number) => string
  align?: 'left' | 'center' | 'right'
  headerAlign?: 'left' | 'center' | 'right'
  showOverflowTooltip?: boolean
  resizable?: boolean
  slot?: string
}

export interface PaginationConfig {
  currentPage: number
  pageSize: number
  total: number
  pageSizes: number[]
  layout: string
}

export function useTable<T = any>(initialData: T[] = []) {
  // 表格数据
  const tableData = ref<T[]>(initialData)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 选择相关
  const selectedRows = ref<T[]>([])
  const selectionEnabled = ref(true)

  // 分页配置
  const pagination = reactive<PaginationConfig>({
    currentPage: 1,
    pageSize: 20,
    total: 0,
    pageSizes: [10, 20, 50, 100],
    layout: 'total, sizes, prev, pager, next, jumper'
  })

  // 排序相关
  const sortConfig = ref<{
    prop: string
    order: 'ascending' | 'descending'
  } | null>(null)

  // 过滤相关
  const filters = reactive<Record<string, any>>({})
  
  // 搜索关键词
  const searchKeyword = ref('')

  // 计算属性
  const hasSelection = computed(() => selectedRows.value.length > 0)
  const isAllSelected = computed(() => 
    tableData.value.length > 0 && selectedRows.value.length === tableData.value.length
  )
  const isIndeterminate = computed(() => 
    selectedRows.value.length > 0 && selectedRows.value.length < tableData.value.length
  )

  // 分页数据
  const paginatedData = computed(() => {
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    return tableData.value.slice(start, end)
  })

  // 设置表格数据
  const setData = (data: T[], total?: number) => {
    tableData.value = data
    pagination.total = total ?? data.length
    selectedRows.value = []
  }

  // 添加数据
  const addData = (item: T) => {
    tableData.value.unshift(item)
    pagination.total++
  }

  // 更新数据
  const updateData = (index: number, item: T) => {
    if (index >= 0 && index < tableData.value.length) {
      tableData.value[index] = item
    }
  }

  // 删除数据
  const removeData = (index: number) => {
    if (index >= 0 && index < tableData.value.length) {
      tableData.value.splice(index, 1)
      pagination.total--
      // 调整当前页
      const maxPage = Math.ceil(pagination.total / pagination.pageSize)
      if (pagination.currentPage > maxPage && maxPage > 0) {
        pagination.currentPage = maxPage
      }
    }
  }

  // 批量删除数据
  const removeBatchData = (items: T[]) => {
    const itemsSet = new Set(items)
    tableData.value = tableData.value.filter(item => !itemsSet.has(item))
    pagination.total = tableData.value.length
    selectedRows.value = []
    // 调整当前页
    const maxPage = Math.ceil(pagination.total / pagination.pageSize)
    if (pagination.currentPage > maxPage && maxPage > 0) {
      pagination.currentPage = maxPage
    }
  }

  // 选择处理
  const handleSelectionChange = (selection: T[]) => {
    selectedRows.value = selection
  }

  const handleSelectAll = (selection: T[]) => {
    selectedRows.value = selection
  }

  const handleSelect = (selection: T[], row: T) => {
    selectedRows.value = selection
  }

  // 清空选择
  const clearSelection = () => {
    selectedRows.value = []
  }

  // 切换选择
  const toggleRowSelection = (row: T, selected?: boolean) => {
    if (selected === undefined) {
      const index = selectedRows.value.indexOf(row)
      if (index > -1) {
        selectedRows.value.splice(index, 1)
      } else {
        selectedRows.value.push(row)
      }
    } else if (selected) {
      if (!selectedRows.value.includes(row)) {
        selectedRows.value.push(row)
      }
    } else {
      const index = selectedRows.value.indexOf(row)
      if (index > -1) {
        selectedRows.value.splice(index, 1)
      }
    }
  }

  // 分页处理
  const handlePageChange = (page: number) => {
    pagination.currentPage = page
  }

  const handlePageSizeChange = (size: number) => {
    pagination.pageSize = size
    pagination.currentPage = 1
  }

  // 排序处理
  const handleSortChange = ({ prop, order }: { prop: string; order: string | null }) => {
    if (order) {
      sortConfig.value = { prop, order: order as 'ascending' | 'descending' }
    } else {
      sortConfig.value = null
    }
  }

  // 过滤处理
  const handleFilterChange = (filters: Record<string, any>) => {
    Object.assign(filters, filters)
  }

  // 搜索处理
  const handleSearch = (keyword: string) => {
    searchKeyword.value = keyword
    pagination.currentPage = 1
  }

  // 重置搜索
  const resetSearch = () => {
    searchKeyword.value = ''
    pagination.currentPage = 1
  }

  // 刷新数据
  const refresh = async (resetPage = false) => {
    if (resetPage) {
      pagination.currentPage = 1
    }
    // 这里可以触发数据重新加载
  }

  // 重置表格状态
  const reset = () => {
    tableData.value = []
    selectedRows.value = []
    pagination.currentPage = 1
    pagination.total = 0
    sortConfig.value = null
    Object.keys(filters).forEach(key => delete filters[key])
    searchKeyword.value = ''
    error.value = null
  }

  // 获取选中行的ID数组
  const getSelectedIds = (idProp = 'id') => {
    return selectedRows.value.map(row => (row as any)[idProp])
  }

  // 根据ID查找行
  const findRowById = (id: any, idProp = 'id') => {
    return tableData.value.find(row => (row as any)[idProp] === id)
  }

  // 根据ID查找行索引
  const findRowIndexById = (id: any, idProp = 'id') => {
    return tableData.value.findIndex(row => (row as any)[idProp] === id)
  }

  return {
    // 状态
    tableData,
    loading,
    error,
    selectedRows,
    selectionEnabled,
    pagination,
    sortConfig,
    filters,
    searchKeyword,
    
    // 计算属性
    hasSelection,
    isAllSelected,
    isIndeterminate,
    paginatedData,
    
    // 方法
    setData,
    addData,
    updateData,
    removeData,
    removeBatchData,
    handleSelectionChange,
    handleSelectAll,
    handleSelect,
    clearSelection,
    toggleRowSelection,
    handlePageChange,
    handlePageSizeChange,
    handleSortChange,
    handleFilterChange,
    handleSearch,
    resetSearch,
    refresh,
    reset,
    getSelectedIds,
    findRowById,
    findRowIndexById
  }
}