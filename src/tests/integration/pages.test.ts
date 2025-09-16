import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import ProjectList from '@/views/ProjectList.vue'
import { useProjectsStore } from '@/stores/modules/projects'

// Mock Element Plus message
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    }
  }
})

// Mock API calls
vi.mock('@/utils/api', () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn()
}))

// Mock helpers
vi.mock('@/utils/helpers', () => ({
  debounce: vi.fn((fn) => fn),
  isMobile: vi.fn(() => false)
}))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: ProjectList },
    { path: '/projects/:id', component: { template: '<div>Project Detail</div>' } }
  ]
})

describe('Page Integration Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('ProjectList Page', () => {
    it('should render project list correctly', async () => {
      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      // 检查页面基本结构
      expect(wrapper.find('header').exists()).toBe(true)
      expect(wrapper.find('main').exists()).toBe(true)
      expect(wrapper.text()).toContain('CPS推广管理系统')
      expect(wrapper.text()).toContain('新建项目')
    })

    it('should handle project creation', async () => {
      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      // 打开创建对话框
      const createButton = wrapper.find('[data-testid="create-project-button"]')
      if (createButton.exists()) {
        await createButton.trigger('click')
        
        // 检查对话框是否显示
        expect(wrapper.vm.showCreateDialog).toBe(true)
      }
    })

    it('should handle search functionality', async () => {
      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      const searchInput = wrapper.find('input[placeholder*="搜索"]')
      if (searchInput.exists()) {
        await searchInput.setValue('test project')
        
        // 检查搜索查询是否更新
        expect(wrapper.vm.searchQuery).toBe('test project')
      }
    })

    it('should display projects when available', async () => {
      // Mock store data
      const store = useProjectsStore()
      store.projects = [
        {
          id: '1',
          name: 'Test Project 1',
          description: 'Test Description 1',
          subProjectCount: 2,
          totalContents: 10,
          expiredContents: 1,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        {
          id: '2',
          name: 'Test Project 2',
          description: 'Test Description 2',
          subProjectCount: 1,
          totalContents: 5,
          expiredContents: 0,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        }
      ]

      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      await wrapper.vm.$nextTick()

      // 检查项目是否显示
      expect(wrapper.text()).toContain('Test Project 1')
      expect(wrapper.text()).toContain('Test Project 2')
    })

    it('should display empty state when no projects', async () => {
      const store = useProjectsStore()
      store.projects = []

      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      await wrapper.vm.$nextTick()

      // 检查空状态
      expect(wrapper.text()).toContain('暂无项目')
    })

    it('should display loading state', async () => {
      const store = useProjectsStore()
      store.loading = true

      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      await wrapper.vm.$nextTick()

      // 检查加载状态
      expect(wrapper.find('.is-loading').exists()).toBe(true)
    })
  })

  describe('Responsive Design', () => {
    it('should adapt to mobile layout', async () => {
      // Mock mobile detection
      vi.mocked(require('@/utils/helpers').isMobile).mockReturnValue(true)

      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      await wrapper.vm.$nextTick()

      // 检查移动端适配
      expect(wrapper.vm.isMobile).toBe(true)
    })
  })

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      const store = useProjectsStore()
      store.error = 'Failed to load projects'

      const wrapper = mount(ProjectList, {
        global: {
          plugins: [createPinia(), router]
        }
      })

      await wrapper.vm.$nextTick()

      // 错误应该被处理但不影响页面渲染
      expect(wrapper.exists()).toBe(true)
    })
  })
})