<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部导航 -->
    <header class="bg-white shadow-sm border-b">
      <div class="container-responsive">
        <div class="flex items-center justify-between h-16 md:h-16">
          <div class="flex items-center space-x-4">
            <h1 class="mobile-title md:text-xl">CPS推广管理系统</h1>
          </div>
          <div class="flex items-center space-x-2 md:space-x-4">
            <el-button type="primary" @click="showCreateDialog = true" :size="isMobile ? 'small' : 'default'"
              class="mobile-button md:px-4 md:py-2">
              <el-icon>
                <Plus />
              </el-icon>
              <span class="hidden sm:inline ml-1">新建项目</span>
              <span class="sm:hidden ml-1">新建</span>
            </el-button>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容 -->
    <main class="container-responsive py-6">
      <!-- 搜索栏 -->
      <div class="bg-white rounded-lg shadow-sm p-3 md:p-4 mb-4 md:mb-6">
        <el-input v-model="searchQuery" placeholder="搜索项目名称或描述..." clearable @input="(value) => handleSearch(value)"
          @clear="searchQuery = ''" class="mobile-search md:max-w-md" :size="isMobile ? 'default' : 'default'">
          <template #prefix>
            <el-icon>
              <Search />
            </el-icon>
          </template>
        </el-input>
      </div>

      <!-- 项目列表 -->
      <div class="mobile-grid tablet-grid desktop-grid">
        <div v-for="project in displayProjects" :key="project.id" class="mobile-card card-hover cursor-pointer"
          @click="goToProject(project.id)">
          <div class="flex items-start justify-between mb-3 md:mb-4">
            <h3 class="text-base md:text-lg font-semibold text-gray-900 truncate flex-1">
              {{ project.name }}
            </h3>
            <el-dropdown @command="handleProjectAction" trigger="click" @click.stop>
              <el-button type="text" :size="isMobile ? 'small' : 'small'" class="touch-target">
                <el-icon>
                  <MoreFilled />
                </el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="`edit-${project.id}`">
                    <el-icon>
                      <Edit />
                    </el-icon>
                    编辑
                  </el-dropdown-item>
                  <el-dropdown-item :command="`delete-${project.id}`" divided>
                    <el-icon>
                      <Delete />
                    </el-icon>
                    删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>

          <p class="text-gray-600 text-sm mb-3 md:mb-4 line-clamp-2">
            {{ project.description || '暂无描述' }}
          </p>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-500">子项目</span>
              <span class="font-medium">{{ project.subProjectCount || 0 }}个</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-500">总内容</span>
              <span class="font-medium">{{ project.totalContents || 0 }}条</span>
            </div>
            <div v-if="project.expiredContents && project.expiredContents > 0"
              class="flex items-center justify-between text-sm">
              <span class="text-gray-500">过期内容</span>
              <span class="text-red-500 font-medium">{{ project.expiredContents }}条</span>
            </div>
          </div>

          <div class="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-gray-100">
            <span class="text-xs text-gray-400">
              更新于 {{ formatRelativeTime(project.updatedAt) }}
            </span>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="displayProjects.length === 0 && !loading" class="text-center py-12">
        <el-empty :description="searchQuery ? '未找到匹配的项目' : '暂无项目，点击右上角创建第一个项目'" />
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center py-12">
        <el-icon class="is-loading text-2xl">
          <Loading />
        </el-icon>
      </div>
    </main>

    <!-- 创建项目对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建新项目" :width="isMobile ? '90%' : '500px'" @close="resetCreateForm"
      :close-on-click-modal="false">
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" :label-width="isMobile ? '100%' : '80px'"
        :class="{ 'form-responsive': isMobile }">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="createForm.name" placeholder="请输入项目名称" clearable maxlength="255" show-word-limit />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="createForm.description" type="textarea" :rows="3" placeholder="请输入项目描述（可选）" maxlength="500"
            show-word-limit />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer flex justify-end space-x-2">
          <el-button @click="showCreateDialog = false" :size="isMobile ? 'default' : 'default'">取消</el-button>
          <el-button type="primary" @click="handleCreateProject" :loading="creating"
            :size="isMobile ? 'default' : 'default'">
            创建
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑项目对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑项目" :width="isMobile ? '90%' : '500px'" @close="resetEditForm"
      :close-on-click-modal="false">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" :label-width="isMobile ? '100%' : '80px'"
        :class="{ 'form-responsive': isMobile }">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入项目名称" clearable maxlength="255" show-word-limit />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="请输入项目描述（可选）" maxlength="500"
            show-word-limit />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer flex justify-end space-x-2">
          <el-button @click="showEditDialog = false" :size="isMobile ? 'default' : 'default'">取消</el-button>
          <el-button type="primary" @click="handleUpdateProject" :loading="updating"
            :size="isMobile ? 'default' : 'default'">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Plus, Search, MoreFilled, Edit, Delete, Loading } from '@element-plus/icons-vue'
import { useProjects } from '@/composables/useProjects'
import { useValidation } from '@/composables/useValidation'
import { useDateFormat } from '@/composables/useDateFormat'
import { debounce, isMobile as checkIsMobile } from '@/utils/helpers'
import type { Project, CreateProjectDto, UpdateProjectDto } from '@/types'

// 响应式数据
const router = useRouter()
const searchQuery = ref('')
const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const createFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()
const editingProject = ref<Project | null>(null)

// 使用组合式函数
const {
  projects,
  loading,
  error,
  pagination,
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  searchProjects
} = useProjects()

const { formatRelativeTime } = useDateFormat()
const { validateProjectName, validateRequired } = useValidation()

// 创建表单
const createForm = reactive({
  name: '',
  description: ''
})

// 编辑表单
const editForm = reactive({
  name: '',
  description: ''
})

// 表单验证规则
const createRules = {
  name: [
    { required: true, message: '请输入项目名称', trigger: 'blur' },
    { validator: validateProjectName, trigger: 'blur' }
  ]
}

const editRules = {
  name: [
    { required: true, message: '请输入项目名称', trigger: 'blur' },
    { validator: validateProjectName, trigger: 'blur' }
  ]
}

// 计算属性
const displayProjects = computed(() => {
  // 当搜索时，projects已经被store更新为搜索结果
  return projects.value
})

const creating = ref(false)
const updating = ref(false)
const isMobile = ref(checkIsMobile())

// 搜索处理 - 使用防抖
const handleSearch = debounce(async (value: string) => {
  if (value.trim()) {
    await searchProjects(value.trim())
  }
}, 300)

// 监听搜索输入
watch(searchQuery, (newValue) => {
  if (newValue.trim()) {
    handleSearch(newValue)
  }
})

// 跳转到项目详情
const goToProject = (id: string) => {
  router.push(`/projects/${id}`)
}

// 项目操作处理
const handleProjectAction = (command: string) => {
  const [action, id] = command.split('-')

  if (action === 'edit') {
    handleEditProject(id)
  } else if (action === 'delete') {
    handleDeleteProject(id)
  }
}

// 编辑项目
const handleEditProject = (id: string) => {
  const project = projects.value.find(p => p.id === id)
  if (project) {
    editingProject.value = project
    editForm.name = project.name
    editForm.description = project.description || ''
    showEditDialog.value = true
  }
}

// 删除项目
const handleDeleteProject = async (id: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个项目吗？删除后将无法恢复，同时会删除该项目下的所有子项目和内容。',
      '确认删除',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )

    await deleteProject(id)
  } catch (err) {
    // 用户取消删除或删除失败
    if (err !== 'cancel') {
      console.error('删除项目失败:', err)
    }
  }
}

// 创建项目
const handleCreateProject = async () => {
  if (!createFormRef.value) return

  try {
    await createFormRef.value.validate()
    creating.value = true

    const projectData: CreateProjectDto = {
      name: createForm.name.trim(),
      description: createForm.description.trim() || undefined
    }

    await createProject(projectData)
    showCreateDialog.value = false
    resetCreateForm()
  } catch (error) {
    if (error !== false) { // 不是验证失败
      console.error('创建项目失败:', error)
    }
  } finally {
    creating.value = false
  }
}

// 更新项目
const handleUpdateProject = async () => {
  if (!editFormRef.value || !editingProject.value) return

  try {
    await editFormRef.value.validate()
    updating.value = true

    const projectData: UpdateProjectDto = {
      name: editForm.name.trim(),
      description: editForm.description.trim() || undefined
    }

    await updateProject(editingProject.value.id, projectData)
    showEditDialog.value = false
    resetEditForm()
  } catch (error) {
    if (error !== false) { // 不是验证失败
      console.error('更新项目失败:', error)
    }
  } finally {
    updating.value = false
  }
}

// 重置创建表单
const resetCreateForm = () => {
  createForm.name = ''
  createForm.description = ''
  createFormRef.value?.resetFields()
}

// 重置编辑表单
const resetEditForm = () => {
  editForm.name = ''
  editForm.description = ''
  editFormRef.value?.resetFields()
  editingProject.value = null
}

// 页面加载时获取数据
onMounted(() => {
  fetchProjects()
})
</script>

<style scoped>
.container-responsive {
  @apply px-4 py-2 md:px-6 md:py-4 lg:px-8 lg:py-6;
  max-width: 1200px;
  margin: 0 auto;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
