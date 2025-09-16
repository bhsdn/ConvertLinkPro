<template>
  <div class="min-h-screen bg-gray-50 p-4 md:p-8">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-2xl md:text-3xl font-bold text-gray-900 mb-6 md:mb-8">CPS推广系统 - API集成测试</h1>
      
      <!-- 健康检查 -->
      <div class="bg-white rounded-lg shadow p-4 md:p-6 mb-4 md:mb-6">
        <h2 class="text-xl font-semibold mb-4">API健康检查</h2>
        <div class="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 mb-4">
          <el-button @click="checkHealth" :loading="healthLoading" type="primary">检查健康状态</el-button>
          <el-tag v-if="healthStatus" :type="healthStatus === 'ok' ? 'success' : 'danger'" size="large">
            {{ healthStatus === 'ok' ? '服务正常' : '服务异常' }}
          </el-tag>
        </div>
        <div v-if="healthData" class="bg-gray-50 p-4 rounded text-sm">
          <pre>{{ JSON.stringify(healthData, null, 2) }}</pre>
        </div>
      </div>

      <!-- 项目管理测试 -->
      <div class="bg-white rounded-lg shadow p-4 md:p-6 mb-4 md:mb-6">
        <h2 class="text-xl font-semibold mb-4">项目管理功能测试</h2>
        <div class="space-y-4">
          <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <el-button @click="testGetProjects" :loading="projectsLoading">获取项目列表</el-button>
            <el-button @click="testCreateProject" :loading="createLoading" type="success">创建测试项目</el-button>
          </div>
          
          <div v-if="projectsData" class="bg-gray-50 p-4 rounded">
            <h3 class="font-medium mb-2">项目列表数据：</h3>
            <div class="text-sm">
              <p>总数: {{ projectsData.total || 0 }} 个项目</p>
              <div v-if="projectsData.data && projectsData.data.length > 0" class="mt-2">
                <div v-for="project in projectsData.data.slice(0, 3)" :key="project.id" class="border-l-4 border-blue-500 pl-3 py-1">
                  <p class="font-medium">{{ project.name }}</p>
                  <p class="text-gray-600 text-xs">{{ project.description || '无描述' }}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="createResult" class="bg-green-50 p-4 rounded">
            <h3 class="font-medium mb-2 text-green-800">创建结果：</h3>
            <p class="text-sm text-green-700">✅ 成功创建项目: {{ createResult.name }}</p>
          </div>
        </div>
      </div>

      <!-- 功能模块状态 -->
      <div class="bg-white rounded-lg shadow p-4 md:p-6 mb-4 md:mb-6">
        <h2 class="text-xl font-semibold mb-4">功能模块状态</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="module in modules" :key="module.name" class="flex items-center justify-between p-3 border rounded">
            <span class="font-medium">{{ module.name }}</span>
            <el-tag :type="module.status === 'completed' ? 'success' : module.status === 'testing' ? 'warning' : 'info'" size="small">
              {{ module.statusText }}
            </el-tag>
          </div>
        </div>
      </div>

      <!-- 错误日志 -->
      <div v-if="errors.length > 0" class="bg-white rounded-lg shadow p-4 md:p-6">
        <h2 class="text-xl font-semibold mb-4 text-red-600">错误日志</h2>
        <div class="space-y-2">
          <div v-for="(error, index) in errors" :key="index" class="bg-red-50 p-3 rounded text-red-700 text-sm">
            {{ error }}
          </div>
        </div>
        <el-button @click="clearErrors" class="mt-4" type="danger" plain>清除错误</el-button>
      </div>

      <!-- 成功日志 -->
      <div v-if="successes.length > 0" class="bg-white rounded-lg shadow p-4 md:p-6 mt-4">
        <h2 class="text-xl font-semibold mb-4 text-green-600">成功日志</h2>
        <div class="space-y-2">
          <div v-for="(success, index) in successes" :key="index" class="bg-green-50 p-3 rounded text-green-700 text-sm">
            ✅ {{ success }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { apiGet, apiPost } from '@/utils/api'

// 响应式数据
const healthLoading = ref(false)
const healthStatus = ref<string>('')
const healthData = ref<any>(null)

const projectsLoading = ref(false)
const projectsData = ref<any>(null)

const createLoading = ref(false)
const createResult = ref<any>(null)

const errors = ref<string[]>([])
const successes = ref<string[]>([])

// 功能模块状态
const modules = ref([
  { name: '项目管理', status: 'completed', statusText: '已完成' },
  { name: '子项目管理', status: 'completed', statusText: '已完成' },
  { name: '内容管理', status: 'completed', statusText: '已完成' },
  { name: '文字口令管理', status: 'completed', statusText: '已完成' },
  { name: '时效性处理', status: 'completed', statusText: '已完成' },
  { name: '移动端适配', status: 'completed', statusText: '已完成' },
  { name: 'API集成', status: 'testing', statusText: '测试中' },
  { name: '部署配置', status: 'completed', statusText: '已完成' }
])

// 健康检查
const checkHealth = async () => {
  healthLoading.value = true
  try {
    const response = await apiGet('/health')
    if (response.success) {
      healthStatus.value = response.data.status
      healthData.value = response.data
      successes.value.push(`API健康检查成功 - 服务状态: ${response.data.status}`)
      ElMessage.success('API健康检查成功')
    } else {
      throw new Error(response.error || 'Health check failed')
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    errors.value.push(`健康检查失败: ${errorMessage}`)
    healthStatus.value = 'error'
    ElMessage.error('健康检查失败')
  } finally {
    healthLoading.value = false
  }
}

// 测试获取项目列表
const testGetProjects = async () => {
  projectsLoading.value = true
  try {
    const response = await apiGet('/projects', { page: 1, limit: 10 })
    if (response.success) {
      projectsData.value = response.data
      successes.value.push(`成功获取项目列表 - 共 ${response.data.total || 0} 个项目`)
      ElMessage.success('获取项目列表成功')
    } else {
      throw new Error(response.error || 'Failed to fetch projects')
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    errors.value.push(`获取项目列表失败: ${errorMessage}`)
    ElMessage.error('获取项目列表失败')
  } finally {
    projectsLoading.value = false
  }
}

// 测试创建项目
const testCreateProject = async () => {
  createLoading.value = true
  try {
    const testProject = {
      name: `CPS推广项目 ${new Date().toLocaleString()}`,
      description: '这是一个API测试创建的CPS推广项目，用于验证系统功能'
    }
    
    const response = await apiPost('/projects', testProject)
    if (response.success) {
      createResult.value = response.data
      successes.value.push(`成功创建项目: ${response.data.name}`)
      ElMessage.success('创建项目成功')
      // 重新获取项目列表
      await testGetProjects()
    } else {
      throw new Error(response.error || 'Failed to create project')
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    errors.value.push(`创建项目失败: ${errorMessage}`)
    ElMessage.error('创建项目失败')
  } finally {
    createLoading.value = false
  }
}

// 清除错误
const clearErrors = () => {
  errors.value = []
}

// 页面加载时自动进行健康检查
onMounted(() => {
  checkHealth()
})
</script>

<style scoped>
pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 0.875rem;
  line-height: 1.5;
  max-height: 200px;
  overflow-y: auto;
}
</style>