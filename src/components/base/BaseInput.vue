<template>
  <el-input
    :model-value="modelValue"
    :type="type"
    :size="size"
    :placeholder="placeholder"
    :clearable="clearable"
    :show-password="showPassword"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength"
    :minlength="minlength"
    :rows="rows"
    :autosize="autosize"
    :validate-event="validateEvent"
    @update:model-value="handleInput"
    @blur="handleBlur"
    @focus="handleFocus"
    @change="handleChange"
    @clear="handleClear"
    v-bind="$attrs"
  >
    <template v-if="$slots.prepend" #prepend>
      <slot name="prepend" />
    </template>
    <template v-if="$slots.append" #append>
      <slot name="append" />
    </template>
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix" />
    </template>
    <template v-if="$slots.suffix" #suffix>
      <slot name="suffix" />
    </template>
  </el-input>
</template>

<script setup lang="ts">
import type { InputSize } from 'element-plus'

interface Props {
  modelValue?: string | number
  type?: string
  size?: InputSize
  placeholder?: string
  clearable?: boolean
  showPassword?: boolean
  disabled?: boolean
  readonly?: boolean
  maxlength?: number
  minlength?: number
  rows?: number
  autosize?: boolean | { minRows?: number; maxRows?: number }
  validateEvent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  size: 'default',
  clearable: false,
  showPassword: false,
  disabled: false,
  readonly: false,
  validateEvent: true
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
  change: [value: string | number]
  clear: []
}>()

const handleInput = (value: string | number) => {
  emit('update:modelValue', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleChange = (value: string | number) => {
  emit('change', value)
}

const handleClear = () => {
  emit('clear')
}
</script>

<style scoped>
.el-input {
  transition: all 0.3s ease;
}

.el-input:focus-within {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}
</style>