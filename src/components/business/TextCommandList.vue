<template>
  <div class="text-command-list">
    <!-- 头部 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">文字口令管理</h3>
        <p class="text-sm text-gray-500 mt-1">
          管理推广文字口令，自动提醒过期时间
        </p>
      </div>
      <div class="flex items-center space-x-3">
        <el-button 
          v-if="hasExpiredCommands"
          type="danger"
          size="small"
          plain
          @click="batchDeleteExpired"
        >
          批量删除过期
        </el-button>
        <base-button 
          type="primary" 
          @click="showCreateDialog = true"
          :icon="Plus"
        >
          添加口令
        </base-button>
      </div>
    </div>

    <!-- 过滤器 -->
    <div class="bg-white rounded-lg border border-gray-200 p-4 mb-6">
      <div class="flex items-center space-x-4">
        <div class="flex-1">
          <base-input
            v-model="searchQuery"
            placeholder="搜索口令内容..."
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </base-input>
        </div>
        <el-select 
          v-model="statusFilter" 
          placeholder="状态筛选"
          clearable
          style="width: 140px"
          @change="applyFilters"
        >
          <el-option label="全部" value="" />
          <el-option label="正常" value="normal" />
          <el-option label="即将过期" value="caution" />
          <el-option label="紧急" value="warning" />
          <el-option label="已过期" value="expired" />
        </el-select>
      </div>
    </div>

    <!-- 口令列表 -->
    <div class="space-y-4">
      <div
        v-for="command in filteredCommands"
        :key="command.id"
        class="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <!-- 左侧内容 -->
          <div class="flex-1 mr-4">
            <div class="flex items-start justify-between mb-2">
              <div class="flex-1">
                <p class="text-gray-900 text-base leading-relaxed mb-2">
                  {{ command.command_text }}
                </p>
                <div class="flex items-center space-x-4 text-sm text-gray-500">
                  <span>有效期：{{ command.expiry_days }}天</span>
                  <span>创建于：{{ formatDate(command.created_at) }}</span>
                </div>
              </div>
              <expiry-status-tag 
                :expiry-date="command.expiry_date"
                size="default"
              />
            </div>
            
            <!-- 复制按钮 -->
            <div class="mt-3">
              <el-button 
                size="small" 
                type="primary" 
                plain
                @click="copyToClipboard(command.command_text)"
              >
                <el-icon><DocumentCopy /></el-icon>
                <span class="ml-1">复制口令</span>
              </el-button>
            </div>
          </div>

          <!-- 右侧操作 -->
          <div class="flex items-center space-x-2">
            <el-button
              size="small"
              text
              type="primary"
              @click="editCommand(command)"
            >
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button
              size="small"
              text
              type="danger"
              @click="deleteCommand(command)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredCommands.length === 0" class="text-center py-12">
        <el-empty 
          :description="searchQuery || statusFilter ? '没有找到匹配的口令' : '暂无文字口令，点击右上角添加第一个口令'" 
        />
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="pagination.total > pagination.pageSize" class="mt-6 flex justify-center">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 创建/编辑对话框 -->
    <base-modal
      v-model="showCreateDialog"
      :title="editingCommand ? '编辑口令' : '添加口令'"
      width="600px"
      @confirm="handleSave"
      @cancel="handleCancel"
      :show-default-footer="true"
      :loading="saving"
    >
      <base-form
        ref="formRef"
        v-model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="口令内容" prop="command_text">
          <base-input
            v-model="formData.command_text"
            type="textarea"
            :rows="4"
            placeholder="请输入推广文字口令内容"
            show-word-limit
            :maxlength="500"
          />
        </el-form-item>
        <el-form-item label="有效天数" prop="expiry_days">
          <el-input-number
            v-model="formData.expiry_days"
            :min="1"
            :max="365"
            placeholder="有效天数"
            class="w-full"
          />
          <div class="text-xs text-gray-500 mt-1">
            设置口令的有效天数，建议根据推广活动周期设置
          </div>
        </el-form-item>
      </base-form>
    </base-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Search, 
  DocumentCopy, 
  Edit, 
  Delete 
} from '@element-plus/icons-vue'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { BaseButton, BaseInput, BaseModal, BaseForm } from '@/components/base'
import ExpiryStatusTag from './ExpiryStatusTag.vue'
import type { TextCommand } from '@/types'

interface Props {
  textCommands: TextCommand[]
  subProjectId: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'create': [data: any]
  'update': [command: TextCommand, data: any]
  'delete': [command: TextCommand]
  'batch-delete-expired': [commands: TextCommand[]]
}>()

// 响应式数据
const showCreateDialog = ref(false)
const saving = ref(false)
const editingCommand = ref<TextCommand | null>(null)
const formRef = ref()
const searchQuery = ref('')
const statusFilter = ref('')

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表单数据
const formData = reactive({
  command_text: '',
  expiry_days: 7
})

// 表单验证规则
const formRules = {
  command_text: [
    { required: true, message: '请输入口令内容', trigger: 'blur' },
    { min: 1, max: 500, message: '长度在 1 到 500 个字符', trigger: 'blur' }
  ],
  expiry_days: [
    { required: true, message: '请设置有效天数', trigger: 'change' },
    { type: 'number', min: 1, max: 365, message: '有效天数在 1 到 365 天之间', trigger: 'change' }
  ]
}

// 计算属性
const filteredCommands = computed(() => {
  let result = [...props.textCommands]
  
  // 搜索过滤
  if (searchQuery.value) {
    const searchTerm = searchQuery.value.toLowerCase()
    result = result.filter(command => 
      command.command_text.toLowerCase().includes(searchTerm)
    )
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(command => {
      const status = getExpiryStatus(command.expiry_date)
      return status === statusFilter.value
    })
  }
  
  // 按到期时间排序
  result.sort((a, b) => {
    const dateA = new Date(a.expiry_date)
    const dateB = new Date(b.expiry_date)
    return dateA.getTime() - dateB.getTime()
  })
  
  // 更新分页总数
  pagination.total = result.length
  
  // 分页处理
  const start = (pagination.page - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return result.slice(start, end)
})

const hasExpiredCommands = computed(() => {
  return props.textCommands.some(command => {
    const now = new Date()
    const expiryDate = new Date(command.expiry_date)
    return expiryDate < now
  })
})

// 方法
const getExpiryStatus = (expiryDate: string) => {
  const now = new Date()
  const expiry = new Date(expiryDate)
  const diffInDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffInDays < 0) return 'expired'
  if (diffInDays <= 1) return 'warning'
  if (diffInDays <= 3) return 'caution'
  return 'normal'
}

const formatDate = (dateString: string) => {
  try {
    return format(new Date(dateString), 'MM-dd HH:mm', { locale: zhCN })
  } catch {
    return dateString
  }
}

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('口令已复制到剪贴板')
  } catch (error) {
    // 降级方案
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      ElMessage.success('口令已复制到剪贴板')
    } catch (err) {
      ElMessage.error('复制失败')
    }
    document.body.removeChild(textArea)
  }
}

const handleSearch = () => {
  pagination.page = 1
}

const applyFilters = () => {
  pagination.page = 1
}

const handlePageChange = (page: number) => {
  pagination.page = page
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
}

const editCommand = (command: TextCommand) => {
  editingCommand.value = command
  formData.command_text = command.command_text
  formData.expiry_days = command.expiry_days
  showCreateDialog.value = true
}

const deleteCommand = async (command: TextCommand) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个口令吗？删除后将无法恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    emit('delete', command)
  } catch {
    // 用户取消删除
  }
}

const batchDeleteExpired = async () => {
  const expiredCommands = props.textCommands.filter(command => {
    const now = new Date()
    const expiryDate = new Date(command.expiry_date)
    return expiryDate < now
  })
  
  if (expiredCommands.length === 0) {
    ElMessage.info('没有过期的口令')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除 ${expiredCommands.length} 个过期口令吗？删除后将无法恢复。`,
      '批量删除过期口令',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    emit('batch-delete-expired', expiredCommands)
  } catch {
    // 用户取消删除
  }
}

const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    const data = {
      command_text: formData.command_text,
      expiry_days: formData.expiry_days
    }
    
    if (editingCommand.value) {
      emit('update', editingCommand.value, data)
    } else {
      emit('create', { ...data, sub_project_id: props.subProjectId })
    }
    
    showCreateDialog.value = false
    resetForm()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('保存失败')
      console.error('保存口令失败:', error)
    }
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  showCreateDialog.value = false
  resetForm()
}

const resetForm = () => {
  editingCommand.value = null
  formData.command_text = ''
  formData.expiry_days = 7
  formRef.value?.resetFields()
}
</script>

<style scoped>
/* 响应式设计 */
@media (max-width: 768px) {
  .text-command-list {
    padding: 0;
  }
  
  .flex.items-center.justify-between {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .flex.items-center.space-x-4 {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .space-x-4 > * {
    margin-right: 0;
  }
}
</style>