<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 头部导航 -->
    <header class="bg-white shadow-sm border-b">
      <div class="container-responsive">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center space-x-4">
            <el-button @click="$router.back()" type="text" size="large">
              <el-icon><ArrowLeft /></el-icon>
            </el-button>
            <h1 v-if="project" class="text-xl font-semibold text-gray-900">
              {{ project.name }}
            </h1>
            <el-skeleton v-else animated>
              <template #template>
                <el-skeleton-item variant="text" style="width: 200px" />
              </template>
            </el-skeleton>
          </div>
          <div class="flex items-center space-x-4">
            <el-button type="primary" @click="showCreateSubProjectDialog = true">
              <el-icon><Plus /></el-icon>
              新建子项目
            </el-button>
            <el-dropdown @command="handleProjectAction" trigger="click">
              <el-button>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">
                    <el-icon><Edit /></el-icon>
                    编辑项目
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <el-icon><Delete /></el-icon>
                    删除项目
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容 -->
    <main class="container-responsive py-6">
      <!-- 项目信息卡片 -->
      <el-card class="mb-6" v-loading="loading">
        <template v-if="project">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="md:col-span-2">
              <h2 class="text-lg font-semibold text-gray-900 mb-2">项目信息</h2>
              <p class="text-gray-600 mb-4">{{ project.description || '暂无描述' }}</p>
              <div class="text-sm text-gray-500">
                <p>创建时间：{{ formatRelativeTime(project.createdAt) }}</p>
                <p>更新时间：{{ formatRelativeTime(project.updatedAt) }}</p>
              </div>
            </div>
            <div class="space-y-4">
              <div class="bg-blue-50 p-4 rounded-lg">
                <div class="text-2xl font-bold text-blue-600">{{ project.subProjectCount || 0 }}</div>
                <div class="text-sm text-blue-500">子项目</div>
              </div>
              <div class="bg-green-50 p-4 rounded-lg">
                <div class="text-2xl font-bold text-green-600">{{ project.totalContents || 0 }}</div>
                <div class="text-sm text-green-500">总内容</div>
              </div>
              <div v-if="project.expiredContents && project.expiredContents > 0" class="bg-red-50 p-4 rounded-lg">
                <div class="text-2xl font-bold text-red-600">{{ project.expiredContents }}</div>
                <div class="text-sm text-red-500">过期内容</div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <el-skeleton animated>
            <template #template>
              <el-skeleton-item variant="text" style="width: 40%" />
              <el-skeleton-item variant="text" style="width: 60%" />
              <el-skeleton-item variant="text" style="width: 30%" />
            </template>
          </el-skeleton>
        </template>
      </el-card>

      <!-- 子项目列表 -->
      <el-card v-loading="subProjectsLoading">
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">子项目管理</h2>
            <el-input
              v-model="searchQuery"
              placeholder="搜索子项目..."
              clearable
              class="w-64"
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </template>

        <!-- 子项目列表 -->
        <div v-if="displaySubProjects.length > 0" class="space-y-4">
          <draggable
            v-model="displaySubProjects"
            item-key="id"
            handle=".drag-handle"
            @end="handleSortEnd"
            class="space-y-4"
          >
            <template #item="{ element: subProject }">
              <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4 flex-1">
                    <div class="drag-handle cursor-move text-gray-400 hover:text-gray-600">
                      <el-icon><Sort /></el-icon>
                    </div>
                    <div class="flex-1 cursor-pointer" @click="goToSubProject(subProject.id)">
                      <h3 class="text-base font-medium text-gray-900 hover:text-blue-600 transition-colors">
                        {{ subProject.name }}
                      </h3>
                      <p v-if="subProject.description" class="text-sm text-gray-600 mt-1 line-clamp-2">
                        {{ subProject.description }}
                      </p>
                      <div class="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span>{{ subProject.contentCount || 0 }} 条内容</span>
                        <span v-if="subProject.expiredContentCount && subProject.expiredContentCount > 0" class="text-red-500">
                          {{ subProject.expiredContentCount }} 条过期
                        </span>
                        <span>排序：{{ subProject.sortOrder }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center space-x-2">
                    <el-button type="text" @click="handleEditSubProject(subProject)">
                      <el-icon><Edit /></el-icon>
                    </el-button>
                    <el-button type="text" @click="handleDeleteSubProject(subProject.id)">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </template>
          </draggable>
        </div>

        <!-- 空状态 -->
        <div v-else-if="!subProjectsLoading" class="text-center py-12">
          <el-empty :description="searchQuery ? '未找到匹配的子项目' : '暂无子项目，点击右上角创建第一个子项目'" />
        </div>
      </el-card>
    </main>

    <!-- 创建子项目对话框 -->
    <el-dialog
      v-model="showCreateSubProjectDialog"
      title="创建子项目"
      width="500px"
      @close="resetCreateSubProjectForm"
    >
      <el-form
        ref="createSubProjectFormRef"
        :model="createSubProjectForm"
        :rules="createSubProjectRules"
        label-width="80px"
      >
        <el-form-item label="项目名称" prop="name">
          <el-input
            v-model="createSubProjectForm.name"
            placeholder="请输入子项目名称"
            clearable
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input
            v-model="createSubProjectForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入子项目描述（可选）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showCreateSubProjectDialog = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleCreateSubProject"
            :loading="creatingSubProject"
          >
            创建
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑子项目对话框 -->
    <el-dialog
      v-model="showEditSubProjectDialog"
      title="编辑子项目"
      width="500px"
      @close="resetEditSubProjectForm"
    >
      <el-form
        ref="editSubProjectFormRef"
        :model="editSubProjectForm"
        :rules="editSubProjectRules"
        label-width="80px"
      >
        <el-form-item label="项目名称" prop="name">
          <el-input
            v-model="editSubProjectForm.name"
            placeholder="请输入子项目名称"
            clearable
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <el-input
            v-model="editSubProjectForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入子项目描述（可选）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showEditSubProjectDialog = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleUpdateSubProject"
            :loading="updatingSubProject"
          >
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { 
  ArrowLeft, 
  Plus, 
  MoreFilled, 
  Edit, 
  Delete, 
  Search, 
  Sort 
} from '@element-plus/icons-vue'
import draggable from 'vuedraggable'
import { useProjects } from '@/composables/useProjects'
import { useSubProjects } from '@/composables/useSubProjects'
import { useValidation } from '@/composables/useValidation'
import { useDateFormat } from '@/composables/useDateFormat'
import { debounce, isMobile as checkIsMobile } from '@/utils/helpers'
import type { Project, SubProject, CreateSubProjectDto, UpdateSubProjectDto } from '@/types'

// 路由和参数
const route = useRoute()
const router = useRouter()
const projectId = route.params.id as string

// 响应式数据
const searchQuery = ref('')
const showCreateSubProjectDialog = ref(false)
const showEditSubProjectDialog = ref(false)
const createSubProjectFormRef = ref<FormInstance>()
const editSubProjectFormRef = ref<FormInstance>()
const editingSubProject = ref<SubProject | null>(null)
const creatingSubProject = ref(false)
const updatingSubProject = ref(false)
const isMobile = ref(checkIsMobile())

// 使用组合式函数
const {
  projects,
  loading,
  getProject,
  updateProject,
  deleteProject
} = useProjects()

const {
  subProjects,
  loading: subProjectsLoading,
  sortedSubProjects,
  loadSubProjects,
  createSubProject,
  updateSubProject,
  deleteSubProject,
  updateSortOrder,
  getNextSortOrder
} = useSubProjects(projectId)

const { formatRelativeTime } = useDateFormat()
const { validateProjectName } = useValidation()

// 计算属性
const project = computed(() => getProject(projectId))
const displaySubProjects = computed(() => {
  if (!searchQuery.value) return sortedSubProjects.value
  
  const keyword = searchQuery.value.toLowerCase()
  return sortedSubProjects.value.filter(sp => 
    sp.name.toLowerCase().includes(keyword) ||
    sp.description?.toLowerCase().includes(keyword)
  )
})

// 表单数据
const createSubProjectForm = reactive({
  name: '',
  description: ''
})

const editSubProjectForm = reactive({
  name: '',
  description: ''
})

// 验证规则
const createSubProjectRules = {
  name: [
    { required: true, message: '请输入子项目名称', trigger: 'blur' },
    { validator: validateProjectName, trigger: 'blur' }
  ]
}

const editSubProjectRules = {
  name: [
    { required: true, message: '请输入子项目名称', trigger: 'blur' },
    { validator: validateProjectName, trigger: 'blur' }
  ]
}

// 搜索处理
const handleSearch = debounce((value: string) => {
  // 搜索是在前端进行的，无需额外处理
}, 300)

// 项目操作处理
const handleProjectAction = async (command: string) => {
  if (command === 'edit') {
    // TODO: 实现编辑项目功能
    ElMessage.info('编辑项目功能待实现')
  } else if (command === 'delete') {
    await handleDeleteProject()
  }
}

// 删除项目
const handleDeleteProject = async () => {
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
    
    await deleteProject(projectId)
    router.push('/')
  } catch (err) {
    if (err !== 'cancel') {
      console.error('删除项目失败:', err)
    }
  }
}

// 跳转到子项目详情
const goToSubProject = (subProjectId: string) => {
  router.push(`/projects/${projectId}/sub-projects/${subProjectId}`)
}

// 创建子项目
const handleCreateSubProject = async () => {
  if (!createSubProjectFormRef.value) return
  
  try {
    await createSubProjectFormRef.value.validate()
    creatingSubProject.value = true
    
    const subProjectData: CreateSubProjectDto = {
      projectId,
      name: createSubProjectForm.name.trim(),
      description: createSubProjectForm.description.trim() || undefined,
      sortOrder: getNextSortOrder()
    }
    
    await createSubProject(subProjectData)
    showCreateSubProjectDialog.value = false
    resetCreateSubProjectForm()
  } catch (error) {
    if (error !== false) {
      console.error('创建子项目失败:', error)
    }
  } finally {
    creatingSubProject.value = false
  }
}

// 编辑子项目
const handleEditSubProject = (subProject: SubProject) => {
  editingSubProject.value = subProject
  editSubProjectForm.name = subProject.name
  editSubProjectForm.description = subProject.description || ''
  showEditSubProjectDialog.value = true
}

// 更新子项目
const handleUpdateSubProject = async () => {
  if (!editSubProjectFormRef.value || !editingSubProject.value) return
  
  try {
    await editSubProjectFormRef.value.validate()
    updatingSubProject.value = true
    
    const subProjectData: UpdateSubProjectDto = {
      name: editSubProjectForm.name.trim(),
      description: editSubProjectForm.description.trim() || undefined
    }
    
    await updateSubProject(editingSubProject.value.id, subProjectData)
    showEditSubProjectDialog.value = false
    resetEditSubProjectForm()
  } catch (error) {
    if (error !== false) {
      console.error('更新子项目失败:', error)
    }
  } finally {
    updatingSubProject.value = false
  }
}

// 删除子项目
const handleDeleteSubProject = async (subProjectId: string) => {
  try {
    await deleteSubProject(subProjectId)
  } catch (err) {
    console.error('删除子项目失败:', err)
  }
}

// 排序结束处理
const handleSortEnd = async () => {
  try {
    const sortItems = displaySubProjects.value.map((item, index) => ({
      id: item.id,
      sortOrder: index + 1
    }))
    
    await updateSortOrder(sortItems)
  } catch (error) {
    console.error('更新排序失败:', error)
    // 重新加载数据
    await loadSubProjects(projectId)
  }
}

// 重置表单
const resetCreateSubProjectForm = () => {
  createSubProjectForm.name = ''
  createSubProjectForm.description = ''
  createSubProjectFormRef.value?.resetFields()
}

const resetEditSubProjectForm = () => {
  editSubProjectForm.name = ''
  editSubProjectForm.description = ''
  editSubProjectFormRef.value?.resetFields()
  editingSubProject.value = null
}

// 页面加载时获取数据
onMounted(async () => {
  // 如果项目列表为空，先加载项目列表
  if (projects.value.length === 0) {
    const { loadProjects } = useProjects()
    await loadProjects()
  }
  
  // 加载子项目列表
  await loadSubProjects(projectId)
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

.drag-handle {
  cursor: move;
}

.drag-handle:hover {
  color: #409eff;
}
</style>