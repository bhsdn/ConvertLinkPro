<template>
  <el-form
    ref="formRef"
    :model="modelValue"
    :rules="rules"
    :label-width="labelWidth"
    :label-position="labelPosition"
    :label-suffix="labelSuffix"
    :inline="inline"
    :size="size"
    :status-icon="statusIcon"
    :validate-on-rule-change="validateOnRuleChange"
    :hide-required-asterisk="hideRequiredAsterisk"
    :show-message="showMessage"
    :inline-message="inlineMessage"
    :disabled="disabled"
    @validate="handleValidate"
    @submit.prevent="handleSubmit"
    v-bind="$attrs"
  >
    <slot :validate="validate" :resetFields="resetFields" :clearValidate="clearValidate" />
    
    <!-- 默认提交按钮 -->
    <el-form-item v-if="showDefaultButtons" class="form-buttons">
      <base-button 
        type="primary" 
        @click="handleSubmit"
        :loading="loading"
        :disabled="disabled"
      >
        {{ submitText }}
      </base-button>
      <base-button 
        @click="handleReset"
        :disabled="loading || disabled"
        class="ml-2"
      >
        {{ resetText }}
      </base-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import BaseButton from './BaseButton.vue'

interface Props {
  modelValue: Record<string, any>
  rules?: FormRules
  labelWidth?: string | number
  labelPosition?: 'left' | 'right' | 'top'
  labelSuffix?: string
  inline?: boolean
  size?: 'large' | 'default' | 'small'
  statusIcon?: boolean
  validateOnRuleChange?: boolean
  hideRequiredAsterisk?: boolean
  showMessage?: boolean
  inlineMessage?: boolean
  disabled?: boolean
  showDefaultButtons?: boolean
  submitText?: string
  resetText?: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  labelWidth: '120px',
  labelPosition: 'right',
  labelSuffix: '：',
  inline: false,
  size: 'default',
  statusIcon: false,
  validateOnRuleChange: true,
  hideRequiredAsterisk: false,
  showMessage: true,
  inlineMessage: false,
  disabled: false,
  showDefaultButtons: false,
  submitText: '提交',
  resetText: '重置',
  loading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, any>]
  submit: [data: Record<string, any>]
  reset: []
  validate: [prop: string, isValid: boolean, message: string]
}>()

const formRef = ref<FormInstance>()

// 表单验证
const validate = async (): Promise<boolean> => {
  if (!formRef.value) return false
  
  try {
    await formRef.value.validate()
    return true
  } catch (error) {
    console.error('表单验证失败:', error)
    return false
  }
}

// 验证指定字段
const validateField = async (props: string | string[]): Promise<boolean> => {
  if (!formRef.value) return false
  
  try {
    await formRef.value.validateField(props)
    return true
  } catch (error) {
    console.error('字段验证失败:', error)
    return false
  }
}

// 重置表单
const resetFields = () => {
  formRef.value?.resetFields()
  emit('reset')
}

// 清除验证信息
const clearValidate = (props?: string | string[]) => {
  formRef.value?.clearValidate(props)
}

// 滚动到第一个错误字段
const scrollToField = (prop: string) => {
  formRef.value?.scrollToField(prop)
}

// 处理表单验证事件
const handleValidate = (prop: string, isValid: boolean, message: string) => {
  emit('validate', prop, isValid, message)
}

// 处理表单提交
const handleSubmit = async () => {
  const isValid = await validate()
  if (isValid) {
    emit('submit', props.modelValue)
  }
}

// 处理表单重置
const handleReset = () => {
  resetFields()
}

// 暴露表单实例方法
defineExpose({
  validate,
  validateField,
  resetFields,
  clearValidate,
  scrollToField,
  formRef
})
</script>

<style scoped>
.form-buttons {
  margin-top: 24px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-form-item__error) {
  font-size: 12px;
  color: #f56c6c;
  line-height: 1;
  padding-top: 4px;
  position: absolute;
  top: 100%;
  left: 0;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

/* 内联表单样式 */
:deep(.el-form--inline .el-form-item) {
  margin-right: 16px;
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  :deep(.el-form-item__label) {
    padding-right: 8px;
  }
  
  .form-buttons {
    margin-top: 16px;
  }
  
  .form-buttons :deep(.el-button) {
    width: 100%;
    margin-bottom: 8px;
  }
  
  .form-buttons :deep(.ml-2) {
    margin-left: 0;
  }
}
</style>