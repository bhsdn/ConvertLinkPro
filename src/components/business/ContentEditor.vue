<template>
  <el-dialog
    v-model="dialogVisible"
    :title="content ? '编辑内容' : '创建内容'"
    width="600px"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="内容类型" prop="contentTypeId">
        <el-select 
          v-model="formData.contentTypeId" 
          placeholder="选择内容类型"
          class="w-full"
          @change="handleContentTypeChange"
        >
          <el-option
            v-for="type in contentTypes"
            :key="type.id"
            :label="type.name"
            :value="type.id"
          />
        </el-select>
      </el-form-item>
      
      <el-form-item label="内容值" prop="value">
        <el-input
          v-model="formData.value"
          :type="selectedContentType?.fieldType === 'text' ? 'textarea' : 'text'"
          :rows="3"
          :placeholder="getContentPlaceholder()"
          clearable
          maxlength="1000"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item 
        v-if="selectedContentType?.hasExpiry"
        label="有效天数" 
        prop="expiryDays"
      >
        <el-input-number
          v-model="formData.expiryDays"
          :min="1"
          :max="365"
          placeholder="有效天数"
          class="w-full"
        />
        <div class="text-xs text-gray-500 mt-1">
          设置内容的有效天数，过期后会有相应提醒
        </div>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleSave"
          :loading="saving"
        >
          {{ content ? '保存' : '创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { SubProjectContent, ContentType, CreateContentDto, UpdateContentDto } from '@/types'

interface Props {
  modelValue: boolean
  subProjectId: string
  contentTypes: ContentType[]
  content?: SubProjectContent | null
}

const props = withDefaults(defineProps<Props>(), {
  content: null
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'success': []
}>()

// 响应式数据
const saving = ref(false)
const formRef = ref<FormInstance>()

// 计算属性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const selectedContentType = computed(() => {
  return props.contentTypes.find(type => type.id === formData.contentTypeId)
})

// 表单数据
const formData = reactive({
  contentTypeId: '',
  value: '',
  expiryDays: null as number | null
})

// 表单验证规则
const formRules = {
  contentTypeId: [
    { required: true, message: '请选择内容类型', trigger: 'change' }
  ],
  value: [
    { required: true, message: '请输入内容值', trigger: 'blur' },
    { min: 1, max: 1000, message: '内容长度在 1 到 1000 个字符', trigger: 'blur' }
  ]
}

// 方法
const getContentPlaceholder = () => {
  if (!selectedContentType.value) return '请输入内容值'
  
  switch (selectedContentType.value.fieldType) {
    case 'url':
      return '请输入URL链接'
    case 'text':
      return '请输入文本内容'
    case 'image':
      return '请输入图片URL'
    default:
      return '请输入内容值'
  }
}

const handleContentTypeChange = () => {
  // 重置有效天数
  if (!selectedContentType.value?.hasExpiry) {
    formData.expiryDays = null
  }
}

const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(props.content ? '内容更新成功' : '内容创建成功')
    emit('success')
    handleClose()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('保存失败')
      console.error('保存内容失败:', error)
    }
  } finally {
    saving.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
  resetForm()
}

const resetForm = () => {
  formData.contentTypeId = ''
  formData.value = ''
  formData.expiryDays = null
  formRef.value?.resetFields()
}

// 监听内容变化，填充表单
watch(() => props.content, (content) => {
  if (content) {
    formData.contentTypeId = content.contentTypeId
    formData.value = content.value
    formData.expiryDays = content.expiryDays || null
  } else {
    resetForm()
  }
}, { immediate: true })
</script>

<style scoped>
/* 无需特殊样式 */
</style>