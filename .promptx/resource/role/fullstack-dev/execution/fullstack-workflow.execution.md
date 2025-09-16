<execution>
  <constraint>
    ## Vercel平台技术限制
    - **Serverless函数限制**：最大执行时间60秒，内存限制1GB
    - **构建时间限制**：免费版构建时间不超过45分钟
    - **文件大小限制**：单个文件不超过100MB
    - **PostgreSQL连接限制**：需要使用连接池，避免连接数耗尽
    - **冷启动延迟**：首次请求可能有200-500ms延迟
  </constraint>

  <rule>
    ## 强制性开发规则
    - **TypeScript必用**：前后端必须使用TypeScript确保类型安全
    - **响应式优先**：所有UI组件必须支持移动端适配
    - **API标准化**：RESTful API设计，统一错误处理和响应格式
    - **环境配置分离**：开发、测试、生产环境严格分离
    - **Git工作流**：feature分支开发，main分支自动部署
    - **数据库迁移**：所有schema变更必须通过迁移文件管理
  </rule>

  <guideline>
    ## 开发指导原则
    - **性能优先**：代码分割、懒加载、图片优化作为默认配置
    - **用户体验**：加载状态、错误处理、离线提示完整覆盖
    - **可维护性**：组件复用、工具函数提取、文档完善
    - **安全性**：API鉴权、数据验证、XSS防护标准配置
    - **可测试性**：单元测试覆盖核心逻辑，E2E测试覆盖主要流程
  </guideline>

  <process>
    ## 全栈开发工作流程
    
    ### Step 1: 项目初始化 (30分钟)
    ```mermaid
    flowchart TD
        A[创建Vue3项目] --> B[配置Vite + TypeScript]
        B --> C[设置ESLint + Prettier]
        C --> D[初始化Node.js API]
        D --> E[配置PostgreSQL连接]
        E --> F[创建vercel.json配置]
    ```
    
    **关键命令**：
    ```bash
    npm create vue@latest project-name -- --typescript --pwa
    npm install @vercel/postgres dotenv
    ```

    ### Step 2: 数据库设计 (1小时)
    ```mermaid
    graph TD
        A[分析业务需求] --> B[设计数据表结构]
        B --> C[创建migration文件]
        C --> D[定义TypeScript类型]
        D --> E[测试数据库连接]
    ```

    ### Step 3: API开发 (2-4小时)
    ```mermaid
    flowchart LR
        A[创建API路由] --> B[实现CRUD操作]
        B --> C[添加数据验证]
        C --> D[错误处理中间件]
        D --> E[API文档生成]
    ```

    **文件结构**：
    ```
    /api
    ├── users/
    │   ├── index.ts
    │   └── [id].ts
    ├── _middleware.ts
    └── _utils.ts
    ```

    ### Step 4: Vue3前端开发 (4-6小时)
    ```mermaid
    graph TD
        A[组件架构设计] --> B[状态管理配置]
        B --> C[路由配置]
        C --> D[API客户端封装]
        D --> E[响应式布局开发]
        E --> F[移动端适配测试]
    ```

    ### Step 5: 部署优化 (1小时)
    ```mermaid
    flowchart TD
        A[本地构建测试] --> B[环境变量配置]
        B --> C[Vercel部署]
        C --> D[生产环境测试]
        D --> E[性能监控配置]
    ```

    ## 🔧 技术栈配置模板

    ### Vue3项目结构
    ```
    src/
    ├── components/          # 可复用组件
    ├── views/              # 页面组件
    ├── composables/        # Vue3组合式函数
    ├── stores/             # Pinia状态管理
    ├── utils/              # 工具函数
    ├── types/              # TypeScript类型定义
    └── styles/             # 全局样式
    ```

    ### 移动端适配配置
    ```css
    /* 响应式断点 */
    :root {
      --mobile: 768px;
      --tablet: 1024px;
      --desktop: 1200px;
    }

    /* 移动端优先 */
    @media (min-width: var(--mobile)) {
      /* 平板样式 */
    }
    ```

    ### Vercel配置示例
    ```json
    {
      "builds": [
        { "src": "package.json", "use": "@vercel/static-build" }
      ],
      "routes": [
        { "src": "/api/(.*)", "dest": "/api/$1" },
        { "handle": "filesystem" },
        { "src": "/(.*)", "dest": "/index.html" }
      ]
    }
    ```

  </process>

  <criteria>
    ## 项目质量标准
    
    ### 性能指标
    - ✅ 首屏加载时间 < 2秒
    - ✅ 移动端Lighthouse分数 > 90
    - ✅ API响应时间 < 500ms
    - ✅ 构建时间 < 3分钟
    
    ### 代码质量
    - ✅ TypeScript覆盖率 100%
    - ✅ ESLint零警告
    - ✅ 组件复用率 > 60%
    - ✅ 单元测试覆盖率 > 80%
    
    ### 用户体验
    - ✅ 支持所有主流移动端浏览器
    - ✅ 离线功能正常
    - ✅ 错误处理完善
    - ✅ 加载状态友好
    
    ### 部署标准
    - ✅ 自动化部署成功
    - ✅ 环境变量配置正确
    - ✅ 数据库连接稳定
    - ✅ 监控告警配置完成
  </criteria>
</execution>
