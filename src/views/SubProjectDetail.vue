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
            <div>
              <h1 v-if="subProject" class="text-xl font-semibold text-gray-900">
                {{ subProject.name }}
              </h1>
              <el-skeleton v-else animated>
                <template #template>
                  <el-skeleton-item variant="text" style="width: 200px" />
                </template>
              </el-skeleton>
              <p v-if="project" class="text-sm text-gray-500">
                {{ project.name }}
              </p>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <el-button type="primary" @click="showCreateContentDialog = true">
              <el-icon><Plus /></el-icon>
              添加内容
            </el-button>
            <el-button type="success" @click="showCreateTextCommandDialog = true">
              <el-icon><Plus /></el-icon>
              文字口令
            </el-button>
            <el-dropdown @command="handleSubProjectAction" trigger="click">
              <el-button>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">
                    <el-icon><Edit /></el-icon>
                    编辑子项目
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <el-icon><Delete /></el-icon>
                    删除子项目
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
      <!-- 子项目信息卡片 -->
      <el-card class="mb-6" v-loading="loading">
        <template v-if="subProject">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="md:col-span-3">
              <h2 class="text-lg font-semibold text-gray-900 mb-2">子项目信息</h2>
              <p class="text-gray-600 mb-4">{{ subProject.description || '暂无描述' }}</p>
              <div class="text-sm text-gray-500">
                <p>创建时间：{{ formatRelativeTime(subProject.createdAt) }}</p>
                <p>更新时间：{{ formatRelativeTime(subProject.updatedAt) }}</p>
              </div>
            </div>
            <div class="space-y-3">
              <div class="bg-blue-50 p-3 rounded-lg">
                <div class="text-xl font-bold text-blue-600">{{ contentsCount }}</div>
                <div class="text-sm text-blue-500">内容数量</div>
              </div>
              <div class="bg-green-50 p-3 rounded-lg">
                <div class="text-xl font-bold text-green-600">{{ validTextCommandsCount }}</div>
                <div class="text-sm text-green-500">有效口令</div>
              </div>
              <div v-if="expiredTextCommandsCount > 0" class="bg-red-50 p-3 rounded-lg">
                <div class="text-xl font-bold text-red-600">{{ expiredTextCommandsCount }}</div>
                <div class="text-sm text-red-500">过期口令</div>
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

      <!-- 内容管理的主体 -->
      <div class="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-6">
        <!-- 内容管理 -->
        <div class="lg:col-span-2">
          <el-card v-loading="contentsLoading">
            <template #header>
              <div class="space-y-4 lg:space-y-0 lg:flex lg:items-center lg:justify-between">
                <h2 class="text-lg font-semibold text-gray-900">内容管理</h2>
                <div class="space-y-2 lg:space-y-0 lg:flex lg:items-center lg:space-x-2">
                  <el-select
                    v-model="selectedContentType"
                    placeholder="选择内容类型"
                    clearable
                    :class="isMobile ? 'w-full' : 'w-48'"
                  >
                    <el-option
                      v-for="type in contentTypes"
                      :key="type.id"
                      :label="type.name"
                      :value="type.id"
                    />
                  </el-select>
                  <el-input
                    v-model="contentSearchQuery"
                    placeholder="搜索内容..."
                    clearable
                    :class="isMobile ? 'w-full' : 'w-48'"
                  >
                    <template #prefix>
                      <el-icon><Search /></el-icon>
                    </template>
                  </el-input>
                </div>
              </div>
            </template>

            <!-- 内容列表 -->
            <div v-if="displayContents.length > 0" class="space-y-3">
              <div 
                v-for="content in displayContents" 
                :key="content.id"
                class="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                      <el-tag size="small" type="info">{{ content.contentType?.name }}</el-tag>
                      <expiry-status-tag v-if="content.expiry_date" :expiryDate="content.expiry_date" />
                    </div>
                    <p class="text-gray-900 mb-2">{{ content.content_value }}</p>
                    <div class="text-sm text-gray-500">
                      更新于 {{ formatRelativeTime(content.updated_at) }}
                    </div>
                  </div>
                  <div class="flex items-center space-x-2">
                    <el-button type="text" size="small" @click="handleEditContent(content)">
                      <el-icon><Edit /></el-icon>
                    </el-button>
                    <el-button type="text" size="small" @click="handleDeleteContent(content.id.toString())">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-else-if="!contentsLoading" class="text-center py-8">
              <el-empty :description="contentSearchQuery || selectedContentType ? '未找到匹配的内容' : '暂无内容，点击右上角添加内容'" />
            </div>
          </el-card>
        </div>

        <!-- 右侧：文字口令管理 -->
        <div>
          <el-card v-loading="textCommandsLoading">
            <template #header>
              <div class="flex items-center justify-between">
                <h2 class="text-lg font-semibold text-gray-900">文字口令</h2>
                <div class="flex items-center space-x-2">
                  <el-select
                    v-model="textCommandFilter"
                    placeholder="状态筛选"
                    class="w-24"
                  >
                    <el-option label="全部" value="all" />
                    <el-option label="有效" value="valid" />
                    <el-option label="警告" value="warning" />
                    <el-option label="过期" value="expired" />
                  </el-select>
                  <el-button 
                    v-if="filteredTextCommands.length > 0" 
                    type="text" 
                    size="small" 
                    @click="copyAllValidCommands"
                  >
                    <el-icon><DocumentCopy /></el-icon>
                    全部复制
                  </el-button>
                </div>
              </div>
            </template>

            <!-- 文字口令列表 -->
            <div v-if="filteredTextCommands.length > 0" class="space-y-3">
              <div 
                v-for="command in filteredTextCommands" 
                :key="command.id"
                class="border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-shadow"
              >
                <div class="flex items-start justify-between mb-2">
                  <expiry-status-tag v-if="command.expiry_date" :expiryDate="command.expiry_date" size="small" />
                  <div class="flex items-center space-x-1">
                    <el-button type="text" size="small" @click="copyTextCommand(command)">
                      <el-icon><DocumentCopy /></el-icon>
                    </el-button>
                    <el-button type="text" size="small" @click="handleEditTextCommand(command)">
                      <el-icon><Edit /></el-icon>
                    </el-button>
                    <el-button type="text" size="small" @click="handleDeleteTextCommand(command.id.toString())">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
                <div class="bg-gray-50 p-2 rounded text-sm font-mono break-all">
                  {{ command.command_text }}
                </div>
                <div v-if="command.description" class="text-sm text-gray-600 mt-2">
                  {{ command.description }}
                </div>
                <div class="text-xs text-gray-500 mt-2">
                  更新于 {{ formatRelativeTime(command.updated_at) }}
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-else-if="!textCommandsLoading" class="text-center py-8">
              <el-empty :description="textCommandFilter !== 'all' ? '无匹配的文字口令' : '暂无文字口令，点击右上角添加'" />
            </div>
          </el-card>
        </div>
      </div>
    </main>

    <!-- 创建内容对话框 -->
    <content-editor
      v-model="showCreateContentDialog"
      :subProjectId="subProjectId"
      :contentTypes="contentTypes"
      @success="handleContentSuccess"
    />

    <!-- 编辑内容对话框 -->
    <content-editor
      v-model="showEditContentDialog"
      :subProjectId="subProjectId"
      :contentTypes="contentTypes"
      :content="editingContent"
      @success="handleContentSuccess"
    />

    <!-- 创建文字口令对话框 -->
    <text-command-dialog
      v-model="showCreateTextCommandDialog"
      :subProjectId="subProjectId"
      @success="handleTextCommandSuccess"
    />

    <!-- 编辑文字口令对话框 -->
    <text-command-dialog
      v-model="showEditTextCommandDialog"
      :subProjectId="subProjectId"
      :textCommand="editingTextCommand"
      @success="handleTextCommandSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft, 
  Plus, 
  MoreFilled, 
  Edit, 
  Delete, 
  Search,
  DocumentCopy
} from '@element-plus/icons-vue'
import { useProjects } from '@/composables/useProjects'
import { useSubProjects } from '@/composables/useSubProjects'
import { useContents } from '@/composables/useContents'
import { useTextCommands } from '@/composables/useTextCommands'
import { useDateFormat } from '@/composables/useDateFormat'
import { useContentTypesStore } from '@/stores/modules/contentTypes'
import { isMobile as checkIsMobile } from '@/utils/helpers'
import ExpiryStatusTag from '@/components/business/ExpiryStatusTag.vue'
import ContentEditor from '@/components/business/ContentEditor.vue'
import TextCommandDialog from '@/components/business/TextCommandDialog.vue'
import type { SubProjectContent, TextCommand } from '@/types'

// 路由和参数
const route = useRoute()
const router = useRouter()
const projectId = route.params.projectId as string
const subProjectId = route.params.id as string

// 响应式数据
const contentSearchQuery = ref('')
const selectedContentType = ref('')
const textCommandFilter = ref('all')
const showCreateContentDialog = ref(false)
const showEditContentDialog = ref(false)
const showCreateTextCommandDialog = ref(false)
const showEditTextCommandDialog = ref(false)
const editingContent = ref<SubProjectContent | null>(null)
const editingTextCommand = ref<TextCommand | null>(null)
const isMobile = ref(checkIsMobile())

// 使用组合式函数
const {
  projects,
  loading,
  getProject
} = useProjects()

const {
  subProjects,
  getSubProject,
  deleteSubProject
} = useSubProjects(projectId)

const {
  contents,
  loading: contentsLoading,
  loadContents,
  deleteContent,
  searchContents
} = useContents(subProjectId)

const {
  textCommands,
  loading: textCommandsLoading,
  validTextCommands,
  expiredTextCommands,
  soonToExpireTextCommands,
  loadTextCommands,
  deleteTextCommand,
  copyTextCommand,
  copyAllValidCommands,
  filterByStatus
} = useTextCommands(subProjectId)

const { formatRelativeTime } = useDateFormat()
const contentTypesStore = useContentTypesStore()

// 计算属性
const project = computed(() => getProject(projectId))
const subProject = computed(() => getSubProject(subProjectId))
const contentTypes = computed(() => contentTypesStore.contentTypes)

// 内容筛选和搜索
const displayContents = computed(() => {
  let filteredContents = contents.value
  
  // 按内容类型筛选
  if (selectedContentType.value) {
    filteredContents = filteredContents.filter(content => 
      content.content_type_id === selectedContentType.value
    )
  }
  
  // 按关键词搜索
  if (contentSearchQuery.value) {
    const keyword = contentSearchQuery.value.toLowerCase()
    filteredContents = filteredContents.filter(content => 
      content.content_value.toLowerCase().includes(keyword)
    )
  }
  
  return filteredContents
})

// 文字口令筛选
const filteredTextCommands = computed(() => {
  return filterByStatus(textCommandFilter.value)
})

// 统计数据
const contentsCount = computed(() => contents.value.length)
const validTextCommandsCount = computed(() => validTextCommands.value.length)
const expiredTextCommandsCount = computed(() => expiredTextCommands.value.length)

// 子项目操作处理
const handleSubProjectAction = async (command: string) => {
  if (command === 'edit') {
    // TODO: 实现编辑子项目功能
    ElMessage.info('编辑子项目功能待实现')
  } else if (command === 'delete') {
    await handleDeleteSubProject()
  }
}

// 删除子项目
const handleDeleteSubProject = async () => {
  try {
    await deleteSubProject(subProjectId)
    router.push(`/projects/${projectId}`)
  } catch (err) {
    console.error('删除子项目失败:', err)
  }
}

// 内容管理
const handleEditContent = (content: SubProjectContent) => {
  editingContent.value = content
  showEditContentDialog.value = true
}

const handleDeleteContent = async (contentId: string) => {
  try {
    await deleteContent(contentId)
  } catch (err) {
    console.error('删除内容失败:', err)
  }
}

const handleContentSuccess = () => {
  showCreateContentDialog.value = false
  showEditContentDialog.value = false
  editingContent.value = null
  // 重新加载内容列表
  loadContents(subProjectId)
}

// 文字口令管理
const handleEditTextCommand = (textCommand: TextCommand) => {
  editingTextCommand.value = textCommand
  showEditTextCommandDialog.value = true
}

const handleDeleteTextCommand = async (textCommandId: string) => {
  try {
    await deleteTextCommand(textCommandId)
  } catch (err) {
    console.error('删除文字口令失败:', err)
  }
}

const handleTextCommandSuccess = () => {
  showCreateTextCommandDialog.value = false
  showEditTextCommandDialog.value = false
  editingTextCommand.value = null
  // 重新加载文字口令列表
  loadTextCommands(subProjectId)
}

// 页面加载时获取数据
onMounted(async () => {
  // 加载内容类型
  if (contentTypes.value.length === 0) {
    await contentTypesStore.fetchContentTypes()
  }
  
  // 加载内容和文字口令
  await Promise.all([
    loadContents(subProjectId),
    loadTextCommands(subProjectId)
  ])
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