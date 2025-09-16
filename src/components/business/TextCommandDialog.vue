<template>
  <el-dialog
    v-model="dialogVisible"
    :title="textCommand ? '编辑文字口令' : '创建文字口令'"
    width="500px"
    @close="handleClose"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
    >
      <el-form-item label="口令内容" prop="command">
        <el-input
          v-model="formData.command"
          placeholder="请输入文字口令"
          clearable
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="口令描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入口令描述（可选）"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="有效天数" prop="expiryDays">
        <el-input-number
          v-model="formData.expiryDays"
          :min="1"
          :max="365"
          placeholder="有效天数"
          class="w-full"
        />
        <div class="text-xs text-gray-500 mt-1">
          设置文字口令的有效天数，过期后会有相应提醒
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
          {{ textCommand ? '保存' : '创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { TextCommand, CreateTextCommandDto, UpdateTextCommandDto } from '@/types'

interface Props {
  modelValue: boolean
  subProjectId: string
  textCommand?: TextCommand | null
}

const props = withDefaults(defineProps<Props>(), {
  textCommand: null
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

// 表单数据
const formData = reactive({
  command: '',
  description: '',
  expiryDays: 30 as number
})

// 表单验证规则
const formRules = {
  command: [
    { required: true, message: '请输入文字口令', trigger: 'blur' },
    { min: 2, max: 100, message: '口令长度在 2 到 100 个字符', trigger: 'blur' },
    { 
      validator: (rule: any, value: string, callback: any) => {
        // 检查是否包含特殊字符
        const invalidChars = /[<>]/
        if (invalidChars.test(value)) {
          callback(new Error('文字口令不能包含 < 或 > 字符'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ],
  expiryDays: [
    { required: true, message: '请输入有效天数', trigger: 'blur' },
    { type: 'number', min: 1, max: 365, message: '有效天数必须在 1 到 365 之间', trigger: 'blur' }
  ]
}

// 方法
const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(props.textCommand ? '文字口令更新成功' : '文字口令创建成功')
    emit('success')
    handleClose()
  } catch (error) {
    if (error !== false) {
      ElMessage.error('保存失败')
      console.error('保存文字口令失败:', error)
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
  formData.command = ''
  formData.description = ''
  formData.expiryDays = 30
  formRef.value?.resetFields()
}

// 监听文字口令变化，填充表单
watch(() => props.textCommand, (textCommand) => {
  if (textCommand) {
    formData.command = textCommand.command
    formData.description = textCommand.description || ''
    formData.expiryDays = textCommand.expiryDays || 30
  } else {
    resetForm()
  }
}, { immediate: true })
</script>

<style scoped>
/* 无需特殊样式 */
</style>