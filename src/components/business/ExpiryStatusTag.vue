<template>
  <el-tag
    :type="statusConfig.type"
    :effect="statusConfig.effect"
    :size="size"
    :class="statusConfig.class"
  >
    <el-icon v-if="showIcon" class="mr-1">
      <component :is="statusConfig.icon" />
    </el-icon>
    {{ statusConfig.text }}
  </el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { 
  CircleCheck, 
  WarningFilled, 
  CircleClose, 
  Clock 
} from '@element-plus/icons-vue'
import { differenceInDays, parseISO } from 'date-fns'
import type { ExpiryStatus } from '@/types'

interface Props {
  expiryDate: string
  size?: 'large' | 'default' | 'small'
  showIcon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'small',
  showIcon: true
})

// 计算过期状态
const getExpiryStatus = (expiryDate: string) => {
  try {
    const days = differenceInDays(parseISO(expiryDate), new Date())
    
    if (days < 0) {
      return {
        status: 'expired' as ExpiryStatus,
        text: `已过期${Math.abs(days)}天`,
        daysRemaining: days
      }
    } else if (days === 0) {
      return {
        status: 'warning' as ExpiryStatus,
        text: '今天过期',
        daysRemaining: days
      }
    } else if (days === 1) {
      return {
        status: 'warning' as ExpiryStatus,
        text: '明天过期',
        daysRemaining: days
      }
    } else if (days <= 3) {
      return {
        status: 'warning' as ExpiryStatus,
        text: `${days}天后过期`,
        daysRemaining: days
      }
    } else if (days <= 7) {
      return {
        status: 'caution' as ExpiryStatus,
        text: `${days}天后过期`,
        daysRemaining: days
      }
    } else {
      return {
        status: 'normal' as ExpiryStatus,
        text: `${days}天后过期`,
        daysRemaining: days
      }
    }
  } catch {
    return {
      status: 'normal' as ExpiryStatus,
      text: '未知状态',
      daysRemaining: 0
    }
  }
}

// 状态配置
const statusConfig = computed(() => {
  const status = getExpiryStatus(props.expiryDate)
  
  switch (status.status) {
    case 'expired':
      return {
        type: 'danger' as const,
        effect: 'dark' as const,
        icon: CircleClose,
        text: status.text,
        class: 'status-expired'
      }
    case 'warning':
      return {
        type: 'danger' as const,
        effect: 'light' as const,
        icon: WarningFilled,
        text: status.text,
        class: 'status-warning'
      }
    case 'caution':
      return {
        type: 'warning' as const,
        effect: 'light' as const,
        icon: Clock,
        text: status.text,
        class: 'status-caution'
      }
    case 'normal':
    default:
      return {
        type: 'success' as const,
        effect: 'light' as const,
        icon: CircleCheck,
        text: status.text,
        class: 'status-normal'
      }
  }
})

// 暴露状态信息供父组件使用
defineExpose({
  statusInfo: computed(() => getExpiryStatus(props.expiryDate))
})
</script>

<style scoped>
.status-expired {
  animation: pulse 2s infinite;
}

.status-warning {
  border-color: #f56c6c;
  background-color: #fef0f0;
  color: #f56c6c;
}

.status-caution {
  border-color: #e6a23c;
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-normal {
  border-color: #67c23a;
  background-color: #f0f9ff;
  color: #67c23a;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

/* 响应式字体大小 */
@media (max-width: 768px) {
  :deep(.el-tag--small) {
    font-size: 11px;
    padding: 2px 6px;
  }
}
</style>