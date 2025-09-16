<template>
  <el-card 
    class="project-card card-hover cursor-pointer"
    shadow="hover"
    @click="handleCardClick"
  >
    <template #header>
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-900 truncate flex-1 mr-2">
          {{ project.name }}
        </h3>
        <el-dropdown 
          @command="handleCommand"
          @click.stop
          trigger="click"
          placement="bottom-end"
        >
          <el-button type="text" size="small" class="text-gray-500 hover:text-gray-700">
            <el-icon><MoreFilled /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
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
    </template>

    <div class="space-y-4">
      <!-- 项目描述 -->
      <p class="text-gray-600 text-sm line-clamp-2 min-h-[2.5rem]">
        {{ project.description || '暂无描述' }}
      </p>

      <!-- 统计信息 -->
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div class="flex items-center justify-between">
          <span class="text-gray-500">子项目</span>
          <div class="flex items-center">
            <el-icon class="text-blue-500 mr-1"><Folder /></el-icon>
            <span class="font-medium text-gray-900">{{ project.sub_project_count || 0 }}个</span>
          </div>
        </div>
        
        <div class="flex items-center justify-between">
          <span class="text-gray-500">总内容</span>
          <div class="flex items-center">
            <el-icon class="text-green-500 mr-1"><Document /></el-icon>
            <span class="font-medium text-gray-900">{{ project.total_contents || 0 }}条</span>
          </div>
        </div>
      </div>

      <!-- 过期内容警告 -->
      <div v-if="project.expired_contents > 0" class="bg-red-50 border border-red-200 rounded-md p-3">
        <div class="flex items-center">
          <el-icon class="text-red-500 mr-2"><Warning /></el-icon>
          <span class="text-red-700 text-sm font-medium">
            {{ project.expired_contents }}个内容已过期
          </span>
        </div>
      </div>

      <!-- 底部信息 -->
      <div class="flex items-center justify-between pt-4 border-t border-gray-100">
        <div class="flex items-center text-xs text-gray-400">
          <el-icon class="mr-1"><Clock /></el-icon>
          <span>{{ formatDate(project.updated_at) }}</span>
        </div>
        
        <div class="flex items-center space-x-2">
          <el-tag 
            v-if="project.sub_project_count > 0" 
            size="small" 
            type="info"
            effect="plain"
          >
            活跃
          </el-tag>
          <el-tag 
            v-if="project.expired_contents > 0" 
            size="small" 
            type="danger"
            effect="plain"
          >
            需处理
          </el-tag>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { MoreFilled, Edit, Delete, Folder, Document, Warning, Clock } from '@element-plus/icons-vue'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { ProjectStats } from '@/types'

interface Props {
  project: ProjectStats
}

const props = defineProps<Props>()

const emit = defineEmits<{
  click: [project: ProjectStats]
  edit: [project: ProjectStats]
  delete: [project: ProjectStats]
}>()

// 格式化日期
const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffInDays === 0) {
      return '今天更新'
    } else if (diffInDays === 1) {
      return '昨天更新'
    } else if (diffInDays < 7) {
      return `${diffInDays}天前更新`
    } else {
      return format(date, 'MM-dd更新', { locale: zhCN })
    }
  } catch {
    return '未知时间'
  }
}

// 处理卡片点击
const handleCardClick = () => {
  emit('click', props.project)
}

// 处理下拉菜单命令
const handleCommand = (command: string) => {
  switch (command) {
    case 'edit':
      emit('edit', props.project)
      break
    case 'delete':
      emit('delete', props.project)
      break
  }
}
</script>

<style scoped>
.project-card {
  transition: all 0.3s ease;
  border-radius: 12px;
  overflow: hidden;
}

.project-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.card-hover {
  @apply transition-all duration-300 ease-in-out;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .project-card {
    margin-bottom: 12px;
  }
  
  .project-card:hover {
    transform: none;
  }
}
</style>