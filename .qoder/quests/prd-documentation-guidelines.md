# 项目内容管理系统 - 开发规范文档

## 1. 项目概述

### 1.1 项目定位

CPS 推广业务的项目内容管理系统，提供项目管理、子项目管理、动态内容管理和时效性处理等核心功能。

### 1.2 技术架构概览

```mermaid
graph TB
    A[Vue3 + TypeScript 前端] --> B[Vercel Serverless API]
    B --> C[PostgreSQL 数据库]
    D[移动端优先响应式设计] --> A
    E[Pinia 状态管理] --> A
    F[Tailwind CSS 样式] --> A
```

## 2. 前端架构规范

### 2.1 技术栈标准

| 技术栈       | 版本要求 | 用途                           |
| ------------ | -------- | ------------------------------ |
| Vue3         | ^3.3.0   | 前端框架，使用 Composition API |
| TypeScript   | ^5.0.0   | 类型系统，全量类型支持         |
| Vite         | ^4.0.0   | 构建工具，快速开发             |
| Vue Router   | ^4.2.0   | 路由管理                       |
| Pinia        | ^2.1.0   | 状态管理                       |
| Element Plus | ^2.4.0   | Vue3 UI 组件库，企业级组件     |
| Tailwind CSS | ^3.3.0   | 原子化 CSS 框架，样式补充      |

### 2.2 项目目录结构

```
src/
├── components/                 # 可复用组件
│   ├── base/                  # 基础组件（基于Element Plus封装）
│   │   ├── BaseButton.vue
│   │   ├── BaseInput.vue
│   │   ├── BaseModal.vue
│   │   ├── BaseTable.vue
│   │   └── BaseForm.vue
│   ├── business/              # 业务组件
│   │   ├── ProjectCard.vue
│   │   ├── SubProjectManager.vue
│   │   ├── ContentEditor.vue
│   │   ├── TextCommandList.vue
│   │   └── ExpiryStatusTag.vue
│   └── layout/                # 布局组件
│       ├── AppHeader.vue
│       ├── AppSidebar.vue
│       └── AppFooter.vue
├── views/                     # 页面组件
│   ├── ProjectList.vue
│   ├── ProjectDetail.vue
│   ├── SubProjectDetail.vue
│   └── Settings.vue
├── stores/                    # Pinia状态管理
│   ├── modules/
│   │   ├── projects.ts
│   │   ├── subProjects.ts
│   │   ├── contents.ts
│   │   └── textCommands.ts
│   └── index.ts
├── composables/               # 组合式函数
│   ├── useProjects.ts
│   ├── useSubProjects.ts
│   ├── useDateFormat.ts
│   ├── useValidation.ts
│   └── useApi.ts
├── utils/                     # 工具函数
│   ├── api.ts
│   ├── date.ts
│   ├── validation.ts
│   ├── constants.ts
│   └── helpers.ts
├── types/                     # TypeScript类型定义
│   ├── api.ts
│   ├── business.ts
│   └── common.ts
├── assets/                    # 静态资源
│   ├── images/
│   ├── icons/
│   └── styles/
└── router/                    # 路由配置
    └── index.ts
```

### 2.3 UI 框架选择与配置

#### 2.3.1 Element Plus 选择理由

**为什么选择 Element Plus：**

- ✅ **Vue3 原生支持**: 专为 Vue3 设计，完美兼容 Composition API
- ✅ **企业级质量**: 稳定可靠，适合 CPS 推广业务场景
- ✅ **移动端适配**: 内置响应式设计，支持移动端优化
- ✅ **中文友好**: 完善的中文文档和本地化支持
- ✅ **TypeScript**: 完整的类型定义，提升开发体验
- ✅ **主题定制**: 支持深度主题定制，符合品牌需求
- ✅ **活跃社区**: 持续维护更新，生态丰富

#### 2.3.2 Element Plus 配置

```typescript
// main.ts
import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import zhCn from "element-plus/locale/zh-cn";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";

const app = createApp(App);

// 配置Element Plus
app.use(ElementPlus, {
  locale: zhCn,
  size: "default", // 全局组件大小
});

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
```

#### 2.3.3 基础组件规范（基于 Element Plus 封装）

```typescript
// BaseButton.vue 示例
<template>
  <el-button
    :type="variant"
    :size="size"
    :disabled="disabled"
    :loading="loading"
    :icon="icon"
    @click="handleClick"
  >
    <slot />
  </el-button>
</template>

<script setup lang="ts">
import type { ButtonType, ButtonSize } from 'element-plus'

interface Props {
  variant?: ButtonType
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  icon?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'default',
  disabled: false,
  loading: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>
```

```typescript
// BaseForm.vue 示例
<template>
  <el-form
    ref="formRef"
    :model="modelValue"
    :rules="rules"
    :label-width="labelWidth"
    :size="size"
    @submit.prevent="handleSubmit"
  >
    <slot :validate="validate" :resetFields="resetFields" />
  </el-form>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'

interface Props {
  modelValue: Record<string, any>
  rules?: FormRules
  labelWidth?: string
  size?: 'large' | 'default' | 'small'
}

const props = withDefaults(defineProps<Props>(), {
  labelWidth: '120px',
  size: 'default'
})

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, any>]
  submit: [data: Record<string, any>]
}>()

const formRef = ref<FormInstance>()

const validate = async () => {
  return await formRef.value?.validate()
}

const resetFields = () => {
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  try {
    await validate()
    emit('submit', props.modelValue)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}
</script>
```

#### 2.3.4 业务组件规范

```typescript
// ProjectCard.vue 示例（使用Element Plus）
<template>
  <el-card
    class="project-card"
    shadow="hover"
    @click="handleCardClick"
  >
    <template #header>
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-semibold truncate">{{ project.name }}</h3>
        <el-dropdown @command="handleCommand">
          <el-button type="text" :icon="MoreFilled" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="edit" :icon="Edit">编辑</el-dropdown-item>
              <el-dropdown-item command="delete" :icon="Delete" divided>删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </template>

    <div class="space-y-3">
      <p class="text-gray-600 text-sm line-clamp-2">{{ project.description }}</p>

      <div class="flex justify-between items-center text-sm text-gray-500">
        <el-tag size="small" type="info">
          <el-icon><Folder /></el-icon>
          {{ subProjectCount }}个子项目
        </el-tag>
        <span>{{ formatDate(project.updatedAt) }}</span>
      </div>

      <!-- 过期状态统计 -->
      <div v-if="expiredCount > 0" class="flex items-center gap-2">
        <el-tag size="small" type="danger">
          <el-icon><Warning /></el-icon>
          {{ expiredCount }}个过期内容
        </el-tag>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { MoreFilled, Edit, Delete, Folder, Warning } from '@element-plus/icons-vue'
import type { Project } from '@/types/business'
import { useDateFormat } from '@/composables/useDateFormat'

interface Props {
  project: Project
  subProjectCount: number
  expiredCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  expiredCount: 0
})

const emit = defineEmits<{
  click: [project: Project]
  edit: [project: Project]
  delete: [project: Project]
}>()

const { formatDate } = useDateFormat()

const handleCardClick = () => {
  emit('click', props.project)
}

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
  cursor: pointer;
  transition: all 0.3s ease;
}

.project-card:hover {
  transform: translateY(-2px);
}
</style>
```

```typescript
// ExpiryStatusTag.vue 示例（时效性状态组件）
<template>
  <el-tag
    :type="statusConfig.type"
    :effect="statusConfig.effect"
    size="small"
  >
    <el-icon><component :is="statusConfig.icon" /></el-icon>
    {{ statusConfig.text }}
  </el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle, WarningFilled, CircleClose } from '@element-plus/icons-vue'
import { useDateFormat } from '@/composables/useDateFormat'

interface Props {
  expiryDate: string
}

const props = defineProps<Props>()
const { getExpiryStatus } = useDateFormat()

const statusConfig = computed(() => {
  const status = getExpiryStatus(props.expiryDate)

  switch (status.status) {
    case 'normal':
      return {
        type: 'success' as const,
        effect: 'light' as const,
        icon: CheckCircle,
        text: status.text
      }
    case 'caution':
      return {
        type: 'warning' as const,
        effect: 'light' as const,
        icon: WarningFilled,
        text: status.text
      }
    case 'warning':
    case 'expired':
      return {
        type: 'danger' as const,
        effect: 'light' as const,
        icon: CircleClose,
        text: status.text
      }
    default:
      return {
        type: 'info' as const,
        effect: 'light' as const,
        icon: CheckCircle,
        text: '未知状态'
      }
  }
})
</script>
```

### 2.4 状态管理规范

#### 2.4.1 Store 结构标准

```typescript
// stores/modules/projects.ts
import { defineStore } from "pinia";
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
} from "@/types/business";
import { projectsApi } from "@/utils/api";

export const useProjectsStore = defineStore("projects", () => {
  // State
  const projects = ref<Project[]>([]);
  const currentProject = ref<Project | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const activeProjects = computed(() =>
    projects.value.filter((p) => p.isActive)
  );

  const projectById = computed(
    () => (id: number) => projects.value.find((p) => p.id === id)
  );

  // Actions
  const fetchProjects = async () => {
    loading.value = true;
    error.value = null;
    try {
      const response = await projectsApi.getAll();
      projects.value = response.data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "获取项目失败";
    } finally {
      loading.value = false;
    }
  };

  const createProject = async (data: CreateProjectDto) => {
    try {
      const response = await projectsApi.create(data);
      projects.value.push(response.data);
      return response.data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "创建项目失败";
      throw err;
    }
  };

  return {
    // State
    projects,
    currentProject,
    loading,
    error,
    // Getters
    activeProjects,
    projectById,
    // Actions
    fetchProjects,
    createProject,
  };
});
```

### 2.5 Composables 规范

#### 2.5.1 业务逻辑封装

```typescript
// composables/useProjects.ts
import { useProjectsStore } from "@/stores/modules/projects";
import { useRouter } from "vue-router";

export function useProjects() {
  const store = useProjectsStore();
  const router = useRouter();

  const createProjectAndNavigate = async (data: CreateProjectDto) => {
    try {
      const project = await store.createProject(data);
      router.push(`/projects/${project.id}`);
      return project;
    } catch (error) {
      // 错误处理逻辑
      throw error;
    }
  };

  const deleteProjectWithConfirm = async (id: number) => {
    if (confirm("确定要删除这个项目吗？")) {
      await store.deleteProject(id);
    }
  };

  return {
    // Store state
    projects: computed(() => store.projects),
    loading: computed(() => store.loading),
    error: computed(() => store.error),

    // Actions
    fetchProjects: store.fetchProjects,
    createProjectAndNavigate,
    deleteProjectWithConfirm,
  };
}
```

#### 2.5.2 工具函数封装

```typescript
// composables/useDateFormat.ts
import { format, differenceInDays, parseISO } from "date-fns";
import { zhCN } from "date-fns/locale";

export function useDateFormat() {
  const formatDate = (date: string | Date, pattern = "yyyy-MM-dd") => {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    return format(dateObj, pattern, { locale: zhCN });
  };

  const getExpiryStatus = (expiryDate: string) => {
    const days = differenceInDays(parseISO(expiryDate), new Date());

    if (days < 0) return { status: "expired", color: "red", text: "已过期" };
    if (days < 3)
      return { status: "warning", color: "red", text: `${days}天后过期` };
    if (days <= 7)
      return { status: "caution", color: "yellow", text: `${days}天后过期` };
    return { status: "normal", color: "green", text: `${days}天后过期` };
  };

  return {
    formatDate,
    getExpiryStatus,
  };
}
```

## 3. 后端架构规范

### 3.1 Vercel Serverless API 结构

```
api/
├── projects/
│   ├── index.ts                # GET /api/projects, POST /api/projects
│   └── [id].ts                 # GET/PUT/DELETE /api/projects/[id]
├── sub-projects/
│   ├── index.ts                # GET /api/sub-projects, POST /api/sub-projects
│   ├── [id].ts                 # GET/PUT/DELETE /api/sub-projects/[id]
│   └── by-project/
│       └── [projectId].ts      # GET /api/sub-projects/by-project/[projectId]
├── contents/
│   ├── index.ts                # GET /api/contents, POST /api/contents
│   ├── [id].ts                 # GET/PUT/DELETE /api/contents/[id]
│   └── by-sub-project/
│       └── [subProjectId].ts   # GET /api/contents/by-sub-project/[subProjectId]
├── text-commands/
│   ├── index.ts                # GET /api/text-commands, POST /api/text-commands
│   ├── [id].ts                 # GET/PUT/DELETE /api/text-commands/[id]
│   └── by-sub-project/
│       └── [subProjectId].ts   # GET /api/text-commands/by-sub-project/[subProjectId]
├── content-types/
│   ├── index.ts                # GET /api/content-types, POST /api/content-types
│   └── [id].ts                 # GET/PUT/DELETE /api/content-types/[id]
└── _utils/
    ├── database.ts             # 数据库连接和查询工具
    ├── validation.ts           # 请求验证中间件
    ├── response.ts             # 统一响应格式
    └── auth.ts                 # 认证中间件（后期扩展）
```

### 3.2 API 接口规范

#### 3.2.1 统一响应格式

```typescript
// _utils/response.ts
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: number;
}

export const successResponse = <T>(
  data: T,
  message?: string
): ApiResponse<T> => ({
  success: true,
  data,
  message,
});

export const errorResponse = (error: string, code = 500): ApiResponse => ({
  success: false,
  error,
  code,
});
```

#### 3.2.2 API 端点示例

```typescript
// api/projects/index.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDatabase } from "../_utils/database";
import { successResponse, errorResponse } from "../_utils/response";
import { validateProjectData } from "../_utils/validation";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const db = await getDatabase();

  switch (req.method) {
    case "GET":
      try {
        const projects = await db.query(`
          SELECT p.*, 
                 COUNT(sp.id) as sub_project_count,
                 MAX(sp.updated_at) as last_sub_project_update
          FROM projects p
          LEFT JOIN sub_projects sp ON p.id = sp.project_id AND sp.is_active = true
          WHERE p.is_active = true
          GROUP BY p.id
          ORDER BY p.updated_at DESC
        `);
        return res.json(successResponse(projects.rows));
      } catch (error) {
        return res.status(500).json(errorResponse("获取项目列表失败"));
      }

    case "POST":
      try {
        const validation = validateProjectData(req.body);
        if (!validation.isValid) {
          return res.status(400).json(errorResponse(validation.error));
        }

        const { name, description } = req.body;
        const result = await db.query(
          `
          INSERT INTO projects (name, description)
          VALUES ($1, $2)
          RETURNING *
        `,
          [name, description]
        );

        return res
          .status(201)
          .json(successResponse(result.rows[0], "项目创建成功"));
      } catch (error) {
        return res.status(500).json(errorResponse("创建项目失败"));
      }

    default:
      return res.status(405).json(errorResponse("方法不允许"));
  }
}
```

### 3.3 数据库设计规范

#### 3.3.1 表结构设计

```sql
-- 项目表
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    CONSTRAINT projects_name_not_empty CHECK (name <> '')
);

-- 子项目表
CREATE TABLE sub_projects (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    CONSTRAINT sub_projects_name_not_empty CHECK (name <> ''),
    CONSTRAINT sub_projects_sort_order_positive CHECK (sort_order >= 0)
);

-- 内容类型定义表
CREATE TABLE content_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    field_type VARCHAR(50) NOT NULL CHECK (field_type IN ('text', 'url', 'image', 'date', 'number')),
    has_expiry BOOLEAN DEFAULT false,
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT content_types_name_not_empty CHECK (name <> '')
);

-- 子项目内容表
CREATE TABLE sub_project_contents (
    id SERIAL PRIMARY KEY,
    sub_project_id INTEGER NOT NULL REFERENCES sub_projects(id) ON DELETE CASCADE,
    content_type_id INTEGER NOT NULL REFERENCES content_types(id),
    content_value TEXT,
    expiry_days INTEGER,
    expiry_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    UNIQUE(sub_project_id, content_type_id),
    CONSTRAINT expiry_days_positive CHECK (expiry_days > 0 OR expiry_days IS NULL)
);

-- 文字口令表
CREATE TABLE text_commands (
    id SERIAL PRIMARY KEY,
    sub_project_id INTEGER NOT NULL REFERENCES sub_projects(id) ON DELETE CASCADE,
    command_text TEXT NOT NULL,
    expiry_days INTEGER NOT NULL CHECK (expiry_days > 0),
    expiry_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    CONSTRAINT text_commands_command_not_empty CHECK (command_text <> '')
);
```

#### 3.3.2 触发器和函数

```sql
-- 自动更新updated_at字段的触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为各表添加触发器
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sub_projects_updated_at BEFORE UPDATE ON sub_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 自动计算到期日期的触发器
CREATE OR REPLACE FUNCTION calculate_expiry_date()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.expiry_days IS NOT NULL THEN
        NEW.expiry_date = CURRENT_DATE + INTERVAL '1 day' * NEW.expiry_days;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_content_expiry_date BEFORE INSERT OR UPDATE ON sub_project_contents
    FOR EACH ROW EXECUTE FUNCTION calculate_expiry_date();

CREATE TRIGGER calculate_command_expiry_date BEFORE INSERT OR UPDATE ON text_commands
    FOR EACH ROW EXECUTE FUNCTION calculate_expiry_date();
```

#### 3.3.3 索引优化

```sql
-- 性能优化索引
CREATE INDEX idx_sub_projects_project_id ON sub_projects(project_id);
CREATE INDEX idx_sub_projects_sort_order ON sub_projects(sort_order);
CREATE INDEX idx_sub_project_contents_sub_project_id ON sub_project_contents(sub_project_id);
CREATE INDEX idx_text_commands_sub_project_id ON text_commands(sub_project_id);
CREATE INDEX idx_text_commands_expiry_date ON text_commands(expiry_date);
CREATE INDEX idx_sub_project_contents_expiry_date ON sub_project_contents(expiry_date);

-- 复合索引
CREATE INDEX idx_projects_active_updated ON projects(is_active, updated_at DESC);
CREATE INDEX idx_sub_projects_active_sort ON sub_projects(project_id, is_active, sort_order);
```

## 4. 用户界面设计（基于 Element Plus）

### 4.1 设计原则

- **移动端优先**: 界面设计优先考虑移动端体验，使用 Element Plus 响应式组件
- **直观易用**: 利用 Element Plus 标准化组件，减少操作步骤，提供清晰的视觉反馈
- **信息层次**: 合理的信息架构和视觉层次，使用 Element Plus 的栅格系统
- **状态可见**: 清晰显示内容状态和时效性信息，使用 Element Plus 的标签和状态组件
- **一致性**: 遵循 Element Plus 设计语言，确保界面一致性

### 4.2 页面结构（Element Plus 组件实现）

#### 4.2.1 项目管理页面（使用 Element Plus）

```vue
<template>
  <div class="project-management-page">
    <!-- 页面头部 -->
    <div class="page-header mb-6">
      <el-page-header content="项目管理">
        <template #extra>
          <el-button
            type="primary"
            :icon="Plus"
            @click="showCreateDialog = true"
          >
            新建项目
          </el-button>
        </template>
      </el-page-header>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section mb-6">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="16" :md="18">
          <el-input
            v-model="searchQuery"
            placeholder="搜索项目名称或描述"
            :prefix-icon="Search"
            clearable
            @input="handleSearch"
          />
        </el-col>
        <el-col :xs="24" :sm="8" :md="6">
          <el-select
            v-model="sortBy"
            placeholder="排序方式"
            style="width: 100%"
          >
            <el-option label="最近更新" value="updated_at" />
            <el-option label="创建时间" value="created_at" />
            <el-option label="项目名称" value="name" />
          </el-select>
        </el-col>
      </el-row>
    </div>

    <!-- 项目列表网格 -->
    <div class="projects-grid">
      <el-row :gutter="16">
        <el-col
          v-for="project in filteredProjects"
          :key="project.id"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
          class="mb-4"
        >
          <ProjectCard
            :project="project"
            :sub-project-count="getSubProjectCount(project.id)"
            :expired-count="getExpiredCount(project.id)"
            @click="navigateToProject"
            @edit="editProject"
            @delete="deleteProject"
          />
        </el-col>
      </el-row>
    </div>

    <!-- 空状态 -->
    <el-empty
      v-if="filteredProjects.length === 0"
      description="暂无项目，点击上方按钮创建第一个项目"
    >
      <el-button type="primary" @click="showCreateDialog = true">
        创建项目
      </el-button>
    </el-empty>

    <!-- 创建项目对话框 -->
    <CreateProjectDialog
      v-model="showCreateDialog"
      @success="handleCreateSuccess"
    />
  </div>
</template>
```

#### 4.2.2 子项目详情页面（使用 Element Plus）

```vue
<template>
  <div class="sub-project-detail-page">
    <!-- 面包屑导航 -->
    <el-breadcrumb class="mb-4">
      <el-breadcrumb-item :to="{ path: '/' }">项目管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: `/projects/${projectId}` }">
        {{ currentProject?.name }}
      </el-breadcrumb-item>
      <el-breadcrumb-item>子项目管理</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 操作工具栏 -->
    <div class="toolbar mb-6">
      <el-space wrap>
        <el-button
          type="primary"
          :icon="Plus"
          @click="showCreateSubProject = true"
        >
          新建子项目
        </el-button>
        <el-button :icon="Sort" @click="showSortDialog = true">
          排序管理
        </el-button>
        <el-button :icon="Refresh" @click="refreshData"> 刷新 </el-button>
      </el-space>
    </div>

    <!-- 子项目列表 -->
    <div class="sub-projects-list">
      <el-collapse v-model="activeCollapse" accordion>
        <el-collapse-item
          v-for="subProject in sortedSubProjects"
          :key="subProject.id"
          :name="subProject.id.toString()"
        >
          <template #title>
            <div class="flex items-center justify-between w-full mr-4">
              <span class="font-semibold text-lg">{{ subProject.name }}</span>
              <div class="flex gap-2">
                <el-tag size="small" type="info">
                  <el-icon><Document /></el-icon>
                  {{ getContentCount(subProject.id) }}个内容
                </el-tag>
                <el-tag size="small" type="warning">
                  <el-icon><ChatLineRound /></el-icon>
                  {{ getCommandCount(subProject.id) }}个口令
                </el-tag>
                <ExpiryStatusTag
                  v-if="getExpiredContentCount(subProject.id) > 0"
                  :expiry-date="getEarliestExpiryDate(subProject.id)"
                />
              </div>
            </div>
          </template>

          <!-- 子项目内容管理 -->
          <div class="sub-project-content p-4">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="基础内容" name="contents">
                <ContentEditor
                  :sub-project="subProject"
                  @update="handleContentUpdate"
                />
              </el-tab-pane>
              <el-tab-pane label="文字口令" name="commands">
                <TextCommandList
                  :sub-project-id="subProject.id"
                  @update="handleCommandUpdate"
                />
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>

    <!-- 空状态 -->
    <el-empty
      v-if="sortedSubProjects.length === 0"
      description="该项目暂无子项目"
    >
      <el-button type="primary" @click="showCreateSubProject = true">
        创建第一个子项目
      </el-button>
    </el-empty>
  </div>
</template>
```

#### 4.2.3 内容编辑器组件

```vue
<template>
  <div class="content-editor">
    <el-form
      ref="formRef"
      :model="contentForm"
      :rules="contentRules"
      label-position="top"
    >
      <el-row :gutter="16">
        <el-col
          :xs="24"
          :sm="12"
          v-for="contentType in contentTypes"
          :key="contentType.id"
        >
          <el-form-item
            :label="contentType.name"
            :prop="`content_${contentType.id}`"
          >
            <!-- URL类型输入框 -->
            <el-input
              v-if="contentType.field_type === 'url'"
              v-model="contentForm[`content_${contentType.id}`]"
              :placeholder="`请输入${contentType.name}`"
              type="url"
            >
              <template #append>
                <el-button
                  :icon="Link"
                  @click="
                    copyToClipboard(contentForm[`content_${contentType.id}`])
                  "
                />
              </template>
            </el-input>

            <!-- 文本类型输入框 -->
            <el-input
              v-else-if="contentType.field_type === 'text'"
              v-model="contentForm[`content_${contentType.id}`]"
              :placeholder="`请输入${contentType.name}`"
              type="textarea"
              :rows="2"
            />

            <!-- 图片上传 -->
            <el-upload
              v-else-if="contentType.field_type === 'image'"
              :show-file-list="false"
              :on-success="
                (response) => handleImageUpload(response, contentType.id)
              "
              action="/api/upload"
            >
              <img
                v-if="contentForm[`content_${contentType.id}`]"
                :src="contentForm[`content_${contentType.id}`]"
                class="w-full h-32 object-cover rounded"
              />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>

            <!-- 时效性设置 -->
            <div v-if="contentType.has_expiry" class="mt-2">
              <el-input-number
                v-model="contentForm[`expiry_${contentType.id}`]"
                :min="1"
                :max="365"
                placeholder="有效天数"
              />
              <span class="ml-2 text-sm text-gray-500">天后过期</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item>
        <el-button type="primary" @click="saveContent" :loading="saving">
          保存内容
        </el-button>
        <el-button @click="resetForm"> 重置 </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
```

### 4.3 Element Plus 响应式设计增强

#### 4.3.1 栅格系统使用

```vue
<!-- 项目卡片网格布局 -->
<el-row :gutter="16">
  <el-col 
    v-for="project in projects" 
    :key="project.id"
    :xs="24"    <!-- 手机端：单列 -->
    :sm="12"    <!-- 平板端：双列 -->
    :md="8"     <!-- 中等屏幕：三列 -->
    :lg="6"     <!-- 大屏幕：四列 -->
    :xl="4"     <!-- 超大屏：六列 -->
    class="mb-4"
  >
    <ProjectCard :project="project" />
  </el-col>
</el-row>
```

#### 4.3.2 表单响应式布局

```vue
<template>
  <el-form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-position="top"
    class="responsive-form"
  >
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入项目名称" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="项目状态" prop="status">
          <el-select
            v-model="form.status"
            placeholder="选择状态"
            style="width: 100%"
          >
            <el-option label="进行中" value="active" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="项目描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入项目描述"
          />
        </el-form-item>
      </el-col>
    </el-row>

    <el-form-item>
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<style scoped>
.responsive-form {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 16px;
}

@media (max-width: 768px) {
  .responsive-form {
    padding: 0 8px;
  }
}
</style>
```

#### 4.3.3 移动端优化组件

```vue
<!-- 移动端友好的操作菜单 -->
<template>
  <div class="mobile-actions">
    <!-- 桌面端：按钮组 -->
    <div class="hidden md:flex gap-2">
      <el-button type="primary" :icon="Plus">新建</el-button>
      <el-button :icon="Edit">编辑</el-button>
      <el-button :icon="Delete" type="danger">删除</el-button>
    </div>

    <!-- 移动端：下拉菜单 -->
    <div class="md:hidden">
      <el-dropdown trigger="click">
        <el-button type="primary">
          操作 <el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item :icon="Plus" command="create"
              >新建</el-dropdown-item
            >
            <el-dropdown-item :icon="Edit" command="edit"
              >编辑</el-dropdown-item
            >
            <el-dropdown-item :icon="Delete" command="delete" divided
              >删除</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>
```

#### 4.3.4 移动端表格优化

```vue
<template>
  <!-- 桌面端表格 -->
  <el-table
    class="hidden md:block"
    :data="tableData"
    stripe
    @selection-change="handleSelectionChange"
  >
    <el-table-column type="selection" width="55" />
    <el-table-column prop="name" label="名称" min-width="120" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <ExpiryStatusTag :expiry-date="row.expiryDate" />
      </template>
    </el-table-column>
    <el-table-column prop="updatedAt" label="更新时间" width="150" />
    <el-table-column fixed="right" label="操作" width="120">
      <template #default="{ row }">
        <el-button type="text" :icon="Edit" @click="editRow(row)" />
        <el-button type="text" :icon="Delete" @click="deleteRow(row)" />
      </template>
    </el-table-column>
  </el-table>

  <!-- 移动端卡片列表 -->
  <div class="md:hidden space-y-3">
    <el-card
      v-for="item in tableData"
      :key="item.id"
      class="mobile-card"
      shadow="hover"
    >
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <h4 class="font-semibold mb-1">{{ item.name }}</h4>
          <p class="text-sm text-gray-600 mb-2">{{ item.description }}</p>
          <div class="flex items-center gap-2">
            <ExpiryStatusTag :expiry-date="item.expiryDate" />
            <span class="text-xs text-gray-500">{{ item.updatedAt }}</span>
          </div>
        </div>
        <el-dropdown trigger="click">
          <el-button type="text" :icon="MoreFilled" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item :icon="Edit" @click="editRow(item)"
                >编辑</el-dropdown-item
              >
              <el-dropdown-item :icon="Delete" @click="deleteRow(item)" divided
                >删除</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-card>
  </div>
</template>
```

## 5. 数据流架构

```mermaid
graph TD
    A[用户操作] --> B[Vue组件事件]
    B --> C[Composables业务逻辑]
    C --> D[Pinia Store状态管理]
    D --> E[API Utils网络请求]
    E --> F[Vercel Serverless函数]
    F --> G[数据库操作]
    G --> H[PostgreSQL数据库]
    H --> G
    G --> F
    F --> E
    E --> D
    D --> I[响应式状态更新]
    I --> J[UI自动更新]
```

### 5.1 整体数据流向

```mermaid
graph LR
    A[用户输入天数] --> B[前端验证]
    B --> C[API请求]
    C --> D[后端验证]
    D --> E[数据库触发器]
    E --> F[自动计算到期日期]
    F --> G[存储到数据库]
    G --> H[返回完整数据]
    H --> I[前端状态更新]
    I --> J[UI显示颜色状态]
```

### 5.2 时效性数据处理流程

```mermaid
graph TD
    A[操作发起] --> B{前端验证}
    B -->|失败| C[显示验证错误]
    B -->|成功| D[发送API请求]
    D --> E{网络请求}
    E -->|失败| F[显示网络错误]
    E -->|成功| G{后端处理}
    G -->|失败| H[显示业务错误]
    G -->|成功| I[更新状态]
    I --> J[UI更新成功]
```

### 5.3 错误处理流程

## 6. 移动端响应式设计规范

```css
/* Tailwind CSS 断点配置 */
module.exports = {
  theme: {
    screens: {
      'sm': '640px',   // 移动端横屏
      'md': '768px',   // 平板端
      'lg': '1024px',  // 桌面端
      'xl': '1280px',  // 大屏桌面端
      '2xl': '1536px'  // 超大屏
    }
  }
}
```

### 6.1 断点设计标准

### 6.2 组件响应式设计

```vue
<template>
  <div
    class="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
  >
    <div
      v-for="project in projects"
      :key="project.id"
      class="bg-white rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition-shadow"
    >
      <h3 class="text-lg sm:text-xl font-semibold mb-2 truncate">
        {{ project.name }}
      </h3>
      <p class="text-gray-600 text-sm sm:text-base mb-4 line-clamp-2">
        {{ project.description }}
      </p>
      <div
        class="flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm text-gray-500"
      >
        <span class="mb-1 sm:mb-0">{{ project.subProjectCount }}个子项目</span>
        <span>{{ formatDate(project.updatedAt) }}</span>
      </div>
    </div>
  </div>
</template>
```

#### 6.2.1 项目卡片响应式布局

```vue
<template>
  <form class="space-y-4 sm:space-y-6 max-w-md sm:max-w-lg mx-auto p-4 sm:p-6">
    <div class="space-y-2">
      <label class="block text-sm font-medium text-gray-700">项目名称</label>
      <input
        type="text"
        class="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
        placeholder="请输入项目名称"
      />
    </div>
    <div class="flex flex-col sm:flex-row gap-3 sm:gap-4">
      <button
        type="submit"
        class="w-full sm:w-auto px-4 py-2 sm:px-6 sm:py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base"
      >
        创建项目
      </button>
      <button
        type="button"
        class="w-full sm:w-auto px-4 py-2 sm:px-6 sm:py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm sm:text-base"
      >
        取消
      </button>
    </div>
  </form>
</template>
```

#### 6.2.2 表单响应式设计

```css
/* 移动端触摸优化 */
.touch-target {
  @apply min-h-[44px] min-w-[44px]; /* iOS推荐的最小触摸面积 */
}

.btn-mobile {
  @apply touch-target px-4 py-3 text-base;
}

/* 防止双击缩放 */
.no-zoom {
  touch-action: manipulation;
}

/* 滚动优化 */
.scroll-smooth {
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
}
```

### 6.3 触摸交互优化

## 7. 性能优化规范

### 7.1 前端性能优化

```typescript
// router/index.ts
import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "ProjectList",
    component: () => import("@/views/ProjectList.vue"),
  },
  {
    path: "/projects/:id",
    name: "ProjectDetail",
    component: () => import("@/views/ProjectDetail.vue"),
  },
];
```

#### 7.1.1 代码分割

```vue
<template>
  <!-- 响应式图片 -->
  <img
    :src="optimizedImageUrl"
    :srcset="imageSrcSet"
    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
    loading="lazy"
    alt="项目图片"
  />
</template>

<script setup lang="ts">
const optimizedImageUrl = computed(() => {
  return `${baseImageUrl}?w=400&q=80&format=webp`;
});

const imageSrcSet = computed(() => {
  return [
    `${baseImageUrl}?w=400&q=80&format=webp 400w`,
    `${baseImageUrl}?w=800&q=80&format=webp 800w`,
    `${baseImageUrl}?w=1200&q=80&format=webp 1200w`,
  ].join(", ");
});
</script>
```

#### 7.1.2 图片优化

```typescript
// 使用computed缓存昂贵的计算
const expensiveComputation = computed(() => {
  return projects.value
    .filter((p) => p.isActive)
    .map((p) => ({
      ...p,
      subProjectCount: subProjects.value.filter((sp) => sp.projectId === p.id)
        .length,
    }))
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
});

// 使用防抖处理搜索
import { debounce } from "lodash-es";

const searchQuery = ref("");
const debouncedSearch = debounce(async (query: string) => {
  if (query.length >= 2) {
    await searchProjects(query);
  }
}, 300);

watch(searchQuery, debouncedSearch);
```

#### 7.1.3 状态管理优化

### 7.2 后端性能优化

```typescript
// 使用JOIN减少查询次数
const getProjectsWithStats = async () => {
  const query = `
    SELECT 
      p.*,
      COUNT(sp.id) as sub_project_count,
      COUNT(CASE WHEN tc.expiry_date < CURRENT_DATE THEN 1 END) as expired_commands_count,
      MAX(GREATEST(p.updated_at, sp.updated_at, tc.updated_at)) as last_activity
    FROM projects p
    LEFT JOIN sub_projects sp ON p.id = sp.project_id AND sp.is_active = true
    LEFT JOIN text_commands tc ON sp.id = tc.sub_project_id AND tc.is_active = true
    WHERE p.is_active = true
    GROUP BY p.id
    ORDER BY last_activity DESC
    LIMIT $1 OFFSET $2
  `;
  return await db.query(query, [limit, offset]);
};
```

#### 7.2.1 数据库查询优化

```typescript
// 使用内存缓存减少数据库查询
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 300 }); // 5分钟缓存

export const getCachedContentTypes = async () => {
  const cacheKey = "content_types";
  let contentTypes = cache.get(cacheKey);

  if (!contentTypes) {
    const result = await db.query("SELECT * FROM content_types ORDER BY name");
    contentTypes = result.rows;
    cache.set(cacheKey, contentTypes);
  }

  return contentTypes;
};
```

#### 7.2.2 缓存策略

## 8. 错误处理与日志规范

### 8.1 前端错误处理

```typescript
// main.ts
app.config.errorHandler = (error, instance, info) => {
  console.error("全局错误:", error);
  console.error("错误信息:", info);

  // 发送错误到监控服务
  sendErrorToMonitoring({
    error: error.message,
    stack: error.stack,
    component: instance?.$options.name,
    info,
  });
};
```

#### 8.1.1 全局错误处理

```typescript
// utils/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || "请求失败";

    // 统一错误提示
    showErrorToast(message);

    // 特殊状态码处理
    if (error.response?.status === 401) {
      // 跳转到登录页
      router.push("/login");
    }

    return Promise.reject(error);
  }
);
```

#### 8.1.2 API 错误处理

### 8.2 后端错误处理

```typescript
// _utils/errorHandler.ts
export const handleApiError = (error: unknown, operation: string) => {
  console.error(`${operation} 错误:`, error);

  if (error instanceof ValidationError) {
    return errorResponse(error.message, 400);
  }

  if (error instanceof DatabaseError) {
    return errorResponse("数据库操作失败", 500);
  }

  return errorResponse("内部服务器错误", 500);
};
```

#### 8.2.2 日志记录

```typescript
// _utils/logger.ts
export const logInfo = (message: string, data?: any) => {
  console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data);
};

export const logError = (message: string, error?: any) => {
  console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error);
};

export const logWarning = (message: string, data?: any) => {
  console.warn(`[WARNING] ${new Date().toISOString()} - ${message}`, data);
};
```

## 9. 测试规范

### 9.1 单元测试规范

#### 9.1.1 组件测试

```typescript
// tests/components/ProjectCard.test.ts
import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import ProjectCard from "@/components/business/ProjectCard.vue";

describe("ProjectCard", () => {
  const mockProject = {
    id: 1,
    name: "测试项目",
    description: "测试描述",
    updatedAt: "2024-01-01T00:00:00Z",
  };

  it("应该正确渲染项目信息", () => {
    const wrapper = mount(ProjectCard, {
      props: {
        project: mockProject,
        subProjectCount: 5,
      },
    });

    expect(wrapper.find("h3").text()).toBe("测试项目");
    expect(wrapper.find("p").text()).toBe("测试描述");
    expect(wrapper.text()).toContain("5个子项目");
  });

  it("应该触发点击事件", async () => {
    const wrapper = mount(ProjectCard, {
      props: {
        project: mockProject,
        subProjectCount: 5,
      },
    });

    await wrapper.trigger("click");
    expect(wrapper.emitted("click")).toBeTruthy();
  });
});
```

#### 9.1.2 Store 测试

```typescript
// tests/stores/projects.test.ts
import { setActivePinia, createPinia } from "pinia";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { useProjectsStore } from "@/stores/modules/projects";

// Mock API
vi.mock("@/utils/api", () => ({
  projectsApi: {
    getAll: vi.fn(() => Promise.resolve({ data: [] })),
    create: vi.fn((data) => Promise.resolve({ data: { id: 1, ...data } })),
  },
}));

describe("Projects Store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("应该正确获取项目列表", async () => {
    const store = useProjectsStore();
    await store.fetchProjects();

    expect(store.loading).toBe(false);
    expect(store.error).toBe(null);
    expect(Array.isArray(store.projects)).toBe(true);
  });

  it("应该正确创建项目", async () => {
    const store = useProjectsStore();
    const projectData = {
      name: "新项目",
      description: "新项目描述",
    };

    const project = await store.createProject(projectData);

    expect(project.id).toBe(1);
    expect(project.name).toBe("新项目");
    expect(store.projects).toContain(project);
  });
});
```

### 9.2 集成测试规范

#### 9.2.1 API 测试

```typescript
// tests/api/projects.test.ts
import { describe, it, expect } from "vitest";
import request from "supertest";
import handler from "@/api/projects/index";

describe("Projects API", () => {
  it("GET /api/projects 应该返回项目列表", async () => {
    const response = await request(handler).get("/api/projects").expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("POST /api/projects 应该创建新项目", async () => {
    const projectData = {
      name: "测试项目",
      description: "测试描述",
    };

    const response = await request(handler)
      .post("/api/projects")
      .send(projectData)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe(projectData.name);
  });
});
```

### 9.3 E2E 测试规范

#### 9.3.1 Playwright 测试

```typescript
// tests/e2e/project-management.test.ts
import { test, expect } from "@playwright/test";

test.describe("项目管理流程", () => {
  test("完整的项目创建到删除流程", async ({ page }) => {
    // 访问项目列表页
    await page.goto("/");

    // 创建新项目
    await page.click('[data-testid="create-project-btn"]');
    await page.fill('[data-testid="project-name-input"]', "测试项目");
    await page.fill('[data-testid="project-desc-input"]', "测试项目描述");
    await page.click('[data-testid="submit-btn"]');

    // 验证项目创建成功
    await expect(
      page.locator('[data-testid="project-card"]').first()
    ).toContainText("测试项目");

    // 进入项目详情
    await page.click('[data-testid="project-card"]');
    await expect(page.locator("h1")).toContainText("测试项目");

    // 创建子项目
    await page.click('[data-testid="create-sub-project-btn"]');
    await page.fill('[data-testid="sub-project-name"]', "测试子项目");
    await page.click('[data-testid="submit-btn"]');

    // 验证子项目创建成功
    await expect(
      page.locator('[data-testid="sub-project-item"]')
    ).toContainText("测试子项目");
  });
});
```

## 10. 部署与运维规范

### 10.1 Vercel 部署配置

#### 10.1.1 vercel.json 配置

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vue",
  "functions": {
    "api/**/*.ts": {
      "runtime": "@vercel/node@3.0.0"
    }
  },
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "handle": "filesystem"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "env": {
    "POSTGRES_URL": "@postgres_url",
    "NODE_ENV": "production"
  },
  "build": {
    "env": {
      "VITE_API_BASE_URL": "https://your-domain.vercel.app"
    }
  }
}
```

#### 10.1.2 环境变量管理

```bash
# .env.local (本地开发)
POSTGRES_URL=postgresql://localhost:5432/convertlinkpro
VITE_API_BASE_URL=http://localhost:3000

# .env.production (生产环境)
POSTGRES_URL=postgresql://user:password@host:port/database
VITE_API_BASE_URL=https://your-domain.vercel.app
```

### 10.2 数据库迁移脚本

```sql
-- migrations/001_initial_schema.sql
BEGIN;

-- 创建基础表结构
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 插入默认内容类型
INSERT INTO content_types (name, field_type, has_expiry, is_system) VALUES
('短链接', 'url', false, true),
('长链接', 'url', false, true),
('团口令', 'text', true, true),
('唤起协议', 'text', false, true),
('H5图片', 'image', false, true),
('小程序图片', 'image', false, true)
ON CONFLICT (name) DO NOTHING;

COMMIT;
```

### 10.3 监控和日志

#### 10.3.1 性能监控

```typescript
// utils/monitoring.ts
export const trackPageView = (pageName: string) => {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", "page_view", {
      page_title: pageName,
      page_location: window.location.href,
    });
  }
};

export const trackUserAction = (action: string, data?: any) => {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", action, {
      custom_parameter: data,
    });
  }
};
```

#### 10.3.2 错误监控

```typescript
// utils/errorReporting.ts
export const reportError = (error: Error, context?: any) => {
  // 发送到错误监控服务（如Sentry）
  if (typeof window !== "undefined" && window.Sentry) {
    window.Sentry.captureException(error, {
      extra: context,
    });
  }

  // 同时记录到控制台
  console.error("Error reported:", error, context);
};
```

## 11. 代码质量保证

### 11.1 ESLint 配置

```javascript
// .eslintrc.js
module.exports = {
  extends: ["@vue/eslint-config-typescript", "@vue/eslint-config-prettier"],
  rules: {
    // Vue特定规则
    "vue/component-name-in-template-casing": ["error", "PascalCase"],
    "vue/require-default-prop": "error",
    "vue/no-unused-vars": "error",

    // TypeScript规则
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-unused-vars": "error",

    // 通用规则
    "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
    "no-debugger": process.env.NODE_ENV === "production" ? "warn" : "off",
  },
};
```

### 11.2 Git 提交规范

```bash
# 提交消息格式
<type>(<scope>): <subject>

# 类型说明
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建过程或辅助工具的变动

# 示例
feat(projects): 添加项目创建功能
fix(api): 修复项目列表查询错误
docs(readme): 更新安装说明
```

### 11.3 代码审查清单

#### 11.3.1 前端代码审查

- [ ] 组件是否遵循单一职责原则
- [ ] Props 和 Emits 是否正确定义类型
- [ ] 是否正确使用响应式 API
- [ ] 错误处理是否完善
- [ ] 性能优化是否到位（computed、watch 使用）
- [ ] 无障碍性是否考虑（aria 标签、语义化 HTML）

#### 11.3.2 后端代码审查

- [ ] API 接口是否遵循 RESTful 规范
- [ ] 数据验证是否完整
- [ ] 错误处理是否统一
- [ ] 数据库查询是否优化
- [ ] 安全性是否考虑（SQL 注入、XSS 等）
- [ ] 响应格式是否统一
