<template>
  <div class="sub-project-manager">
    <!-- 头部操作区 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-xl font-semibold text-gray-900">子项目管理</h2>
        <p class="text-sm text-gray-500 mt-1">
          共 {{ subProjects.length }} 个子项目
        </p>
      </div>
      <base-button 
        type="primary" 
        @click="showCreateDialog = true"
        :icon="Plus"
      >
        新建子项目
      </base-button>
    </div>

    <!-- 子项目列表 -->
    <div class="space-y-4">
      <div
        v-for="subProject in sortedSubProjects"
        :key="subProject.id"
        class="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <!-- 左侧信息 -->
          <div class="flex-1 mr-4">
            <div class="flex items-center mb-2">
              <h3 
                class="text-lg font-medium text-gray-900 cursor-pointer hover:text-blue-600"
                @click="$emit('view-details', subProject)"
              >
                {{ subProject.name }}
              </h3>
              <span class="ml-3 text-xs text-gray-400">
                排序: {{ subProject.sort_order }}
              </span>
            </div>
            
            <p class="text-gray-600 text-sm mb-3 line-clamp-2">
              {{ subProject.description || '暂无描述' }}
            </p>
            
            <!-- 统计信息 -->
            <div class="flex items-center space-x-6 text-sm text-gray-500">
              <div class="flex items-center">
                <el-icon class="mr-1"><Document /></el-icon>
                <span>{{ subProject.content_count || 0 }}个内容</span>
              </div>
              <div class="flex items-center">
                <el-icon class="mr-1"><ChatDotRound /></el-icon>
                <span>{{ subProject.text_command_count || 0 }}个口令</span>
              </div>
              <div v-if="subProject.expired_count > 0" class="flex items-center text-red-500">
                <el-icon class="mr-1"><Warning /></el-icon>
                <span>{{ subProject.expired_count }}个过期</span>
              </div>
            </div>
          </div>

          <!-- 右侧操作 -->
          <div class="flex items-center space-x-2">
            <!-- 排序控制 -->
            <div class="flex flex-col">
              <el-button
                size="small"
                text
                :disabled="isFirst(subProject)"
                @click="moveUp(subProject)"
              >
                <el-icon><ArrowUp /></el-icon>
              </el-button>
              <el-button
                size="small"
                text
                :disabled="isLast(subProject)"
                @click="moveDown(subProject)"
              >
                <el-icon><ArrowDown /></el-icon>
              </el-button>
            </div>
            
            <!-- 操作菜单 -->
            <el-dropdown @command="(cmd) => handleCommand(cmd, subProject)">
              <el-button size="small" text>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="view">
                    <el-icon><View /></el-icon>
                    <span class="ml-2">查看详情</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="edit">
                    <el-icon><Edit /></el-icon>
                    <span class="ml-2">编辑</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <el-icon><Delete /></el-icon>
                    <span class="ml-2">删除</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="subProjects.length === 0" class="text-center py-12">
        <el-empty description="暂无子项目，点击右上角创建第一个子项目" />
      </div>
    </div>

    <!-- 创建/编辑对话框 -->
    <base-modal
      v-model="showCreateDialog"
      :title="editingSubProject ? '编辑子项目' : '创建子项目'"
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
        <el-form-item label="项目名称" prop="name">
          <base-input
            v-model="formData.name"
            placeholder="请输入子项目名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="项目描述" prop="description">
          <base-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入子项目描述（可选）"
          />
        </el-form-item>
        <el-form-item label="排序序号" prop="sort_order">
          <el-input-number
            v-model="formData.sort_order"
            :min="0"
            :max="9999"
            placeholder="排序序号"
            class="w-full"
          />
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
  Document,
  ChatDotRound,
  Warning,
  ArrowUp,
  ArrowDown,
  MoreFilled,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { BaseButton, BaseInput, BaseModal, BaseForm } from '@/components/base'
import type { SubProjectStats } from '@/types'

interface Props {
  subProjects: SubProjectStats[]
  projectId: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'view-details': [subProject: SubProjectStats]
  'create': [data: any]
  'update': [subProject: SubProjectStats, data: any]
  'delete': [subProject: SubProjectStats]
  'move-up': [subProject: SubProjectStats]
  'move-down': [subProject: SubProjectStats]
}>()

// 响应式数据
const showCreateDialog = ref(false)
const saving = ref(false)
const editingSubProject = ref<SubProjectStats | null>(null)
const formRef = ref()

// 表单数据
const formData = reactive({
  name: '',
  description: '',
  sort_order: 0
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入子项目名称', trigger: 'blur' },
    { min: 1, max: 255, message: '长度在 1 到 255 个字符', trigger: 'blur' }
  ]
}

// 计算属性
const sortedSubProjects = computed(() => {
  return [...props.subProjects].sort((a, b) => {
    if (a.sort_order === b.sort_order) {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    }
    return a.sort_order - b.sort_order
  })
})

// 判断是否为第一个
const isFirst = (subProject: SubProjectStats) => {
  const sorted = sortedSubProjects.value
  return sorted.length > 0 && sorted[0].id === subProject.id
}

// 判断是否为最后一个
const isLast = (subProject: SubProjectStats) => {
  const sorted = sortedSubProjects.value
  return sorted.length > 0 && sorted[sorted.length - 1].id === subProject.id
}

// 向上移动
const moveUp = (subProject: SubProjectStats) => {
  emit('move-up', subProject)
}

// 向下移动
const moveDown = (subProject: SubProjectStats) => {
  emit('move-down', subProject)
}

// 处理命令
const handleCommand = (command: string, subProject: SubProjectStats) => {
  switch (command) {
    case 'view':
      emit('view-details', subProject)
      break
    case 'edit':
      editSubProject(subProject)
      break
    case 'delete':
      deleteSubProject(subProject)
      break
  }
}

// 编辑子项目
const editSubProject = (subProject: SubProjectStats) => {
  editingSubProject.value = subProject
  formData.name = subProject.name
  formData.description = subProject.description || ''
  formData.sort_order = subProject.sort_order
  showCreateDialog.value = true
}

// 删除子项目
const deleteSubProject = async (subProject: SubProjectStats) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除子项目"${subProject.name}"吗？删除后将无法恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    emit('delete', subProject)
  } catch {
    // 用户取消删除
  }
}

// 保存
const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    const data = {
      name: formData.name,
      description: formData.description,
      sort_order: formData.sort_order
    }
    
    if (editingSubProject.value) {
      emit('update', editingSubProject.value, data)
    } else {
      emit('create', { ...data, project_id: props.projectId })
    }
    
    showCreateDialog.value = false
    resetForm()
  } catch (error) {
    if (error !== false) { // 不是验证失败
      ElMessage.error('保存失败')
      console.error('保存子项目失败:', error)
    }
  } finally {
    saving.value = false
  }
}

// 取消
const handleCancel = () => {
  showCreateDialog.value = false
  resetForm()
}

// 重置表单
const resetForm = () => {
  editingSubProject.value = null
  formData.name = ''
  formData.description = ''
  formData.sort_order = 0
  formRef.value?.resetFields()
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sub-project-manager {
    padding: 0;
  }
  
  .flex.items-center.justify-between {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .space-x-6 > * {
    margin-right: 12px;
  }
}
</style>