# ConvertLinkPro API 文档

## 项目概述

ConvertLinkPro 是一个基于Vue3 + TypeScript + Element Plus + Tailwind CSS的CPS推广项目内容管理系统，采用Vercel Serverless架构，使用PostgreSQL数据库。

## ⚠️ 安全配置重要说明

### 环境变量配置

**重要提醒：绝对不要将包含真实密码的环境变量文件提交到Git仓库！**

1. **复制模板文件**：

   ```bash
   cp .env.development.template .env.development
   cp .env.production.template .env.production
   ```

2. **配置真实环境变量**：
   - 编辑 `.env.development` 填入本地开发环境的真实数据库连接信息
   - 编辑 `.env.production` 填入生产环境的真实配置

3. **验证 .gitignore**：
   确保以下文件已被忽略：
   ```
   .env
   .env.local
   .env.development
   .env.production
   ```

### 数据库密码安全

- 使用强密码（建议包含字母、数字、特殊字符）
- 定期更换数据库密码
- 不同环境使用不同的数据库账户和密码
- 生产环境建议使用环境变量注入而非文件配置

## 技术栈

### 前端

- **Vue 3.5** - 使用Composition API
- **TypeScript 5.8** - 全量类型支持
- **Element Plus 2.11** - Vue3 UI组件库
- **Tailwind CSS 4.1** - 原子化CSS框架
- **Vite 7.0** - 构建工具
- **Pinia 3.0** - 状态管理
- **Vue Router 4.5** - 路由管理

### 后端

- **Vercel Serverless Functions** - 无服务器架构
- **PostgreSQL** - 关系型数据库
- **TypeScript** - 后端类型支持

## 数据库设计

### 核心表结构

1. **projects** - 项目表
2. **sub_projects** - 子项目表
3. **content_types** - 内容类型定义表
4. **sub_project_contents** - 子项目内容表
5. **text_commands** - 文字口令表

详细的数据库结构请参考 `database-schema.sql` 文件。

## API 接口

### 基础URL

- 开发环境: `http://localhost:3000/api`
- 生产环境: `https://your-domain.vercel.app/api`

### 统一响应格式

```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "error": string,
  "code": number,
  "timestamp": string
}
```

### 项目管理 API

#### 获取项目列表

```
GET /api/projects
Query Parameters:
- page: number (页码，默认1)
- limit: number (每页数量，默认10)
- search: string (搜索关键词)

Response:
{
  "success": true,
  "data": {
    "data": [项目列表],
    "total": 总数,
    "page": 当前页,
    "limit": 每页数量,
    "totalPages": 总页数
  }
}
```

#### 创建项目

```
POST /api/projects
Body:
{
  "name": "项目名称",
  "description": "项目描述"
}
```

#### 获取单个项目

```
GET /api/projects/{id}
```

#### 更新项目

```
PUT /api/projects/{id}
Body:
{
  "name": "项目名称",
  "description": "项目描述"
}
```

#### 删除项目

```
DELETE /api/projects/{id}
```

### 子项目管理 API

#### 获取子项目列表

```
GET /api/sub-projects
Query Parameters:
- project_id: number (项目ID)
- page: number
- limit: number
- search: string
```

#### 根据项目ID获取子项目

```
GET /api/sub-projects/by-project/{projectId}
```

#### 创建子项目

```
POST /api/sub-projects
Body:
{
  "project_id": 项目ID,
  "name": "子项目名称",
  "description": "子项目描述",
  "sort_order": 排序序号
}
```

#### 获取单个子项目

```
GET /api/sub-projects/{id}
```

#### 更新子项目

```
PUT /api/sub-projects/{id}
Body:
{
  "name": "子项目名称",
  "description": "子项目描述",
  "sort_order": 排序序号
}
```

#### 删除子项目

```
DELETE /api/sub-projects/{id}
```

### 内容类型管理 API

#### 获取所有内容类型

```
GET /api/content-types
```

#### 创建内容类型

```
POST /api/content-types
Body:
{
  "name": "类型名称",
  "field_type": "text|url|image|date|number",
  "has_expiry": boolean,
  "description": "类型描述"
}
```

#### 获取单个内容类型

```
GET /api/content-types/{id}
```

#### 更新内容类型（仅限非系统类型）

```
PUT /api/content-types/{id}
```

#### 删除内容类型（仅限非系统类型且未被使用）

```
DELETE /api/content-types/{id}
```

### 内容管理 API

#### 获取内容列表

```
GET /api/contents
Query Parameters:
- sub_project_id: number
- content_type_id: number
- expired_only: boolean
- page: number
- limit: number
- search: string
```

#### 创建内容

```
POST /api/contents
Body:
{
  "sub_project_id": 子项目ID,
  "content_type_id": 内容类型ID,
  "content_value": "内容值",
  "expiry_days": 有效天数
}
```

#### 获取单个内容

```
GET /api/contents/{id}
```

#### 更新内容

```
PUT /api/contents/{id}
Body:
{
  "content_value": "内容值",
  "expiry_days": 有效天数
}
```

#### 删除内容

```
DELETE /api/contents/{id}
```

### 文字口令管理 API

#### 获取口令列表

```
GET /api/text-commands
Query Parameters:
- sub_project_id: number
- expired_only: boolean
- page: number
- limit: number
- search: string
```

#### 创建口令

```
POST /api/text-commands
Body:
{
  "sub_project_id": 子项目ID,
  "command_text": "口令文本",
  "expiry_days": 有效天数
}
```

#### 获取单个口令

```
GET /api/text-commands/{id}
```

#### 更新口令

```
PUT /api/text-commands/{id}
Body:
{
  "command_text": "口令文本",
  "expiry_days": 有效天数
}
```

#### 删除口令

```
DELETE /api/text-commands/{id}
```

## 部署说明

### 环境变量配置

在Vercel控制台中设置以下环境变量：

```
POSTGRES_URL=postgresql://username:password@hostname:5432/database
NODE_ENV=production
```

### 部署命令

1. 连接GitHub仓库到Vercel
2. 自动检测为Vue.js项目
3. 构建命令: `npm run build`
4. 输出目录: `dist`
5. 环境变量配置完成后部署

## 开发指南

### 本地开发环境搭建

1. 克隆项目

```bash
git clone <repository-url>
cd ConvertLinkPro
```

2. 安装依赖

```bash
npm install
```

3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入正确的数据库连接信息
```

4. 初始化数据库

```bash
# 在PostgreSQL中执行 database-schema.sql
```

5. 启动开发服务器

```bash
npm run dev
```

### 项目结构

```
├── api/                    # Vercel Serverless API
│   ├── _utils/            # API工具函数
│   ├── projects/          # 项目相关API
│   ├── sub-projects/      # 子项目相关API
│   ├── contents/          # 内容相关API
│   ├── text-commands/     # 口令相关API
│   └── content-types/     # 内容类型相关API
├── src/
│   ├── components/        # Vue组件
│   ├── views/            # 页面组件
│   ├── stores/           # Pinia状态管理
│   ├── composables/      # 组合式函数
│   ├── utils/            # 工具函数
│   ├── types/            # TypeScript类型定义
│   └── assets/           # 静态资源
├── database-schema.sql    # 数据库结构
├── vercel.json           # Vercel配置
└── package.json          # 项目配置
```

## 特性

### 核心功能

- ✅ 项目管理（CRUD）
- ✅ 子项目管理（CRUD + 排序）
- ✅ 动态内容类型配置
- ✅ 内容管理（支持时效性）
- ✅ 文字口令管理（支持时效性）
- ✅ 移动端响应式设计
- ✅ TypeScript全量类型支持

### 技术特性

- ✅ Serverless架构
- ✅ 数据库连接池优化
- ✅ 统一错误处理
- ✅ 请求验证中间件
- ✅ 软删除机制
- ✅ 自动触发器（时效性计算）

## 许可证

MIT License
