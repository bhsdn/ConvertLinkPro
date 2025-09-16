import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      redirect: '/projects'
    },
    {
      path: '/projects',
      name: 'ProjectList',
      component: () => import('@/views/ProjectList.vue'),
      meta: {
        title: '项目管理'
      }
    },
    {
      path: '/projects/:id',
      name: 'ProjectDetail',
      component: () => import('@/views/ProjectDetail.vue'),
      meta: {
        title: '项目详情'
      }
    },
    {
      path: '/sub-projects/:id',
      name: 'SubProjectDetail',
      component: () => import('@/views/SubProjectDetail.vue'),
      meta: {
        title: '子项目详情'
      }
    },
    {
      path: '/api-test',
      name: 'ApiTest',
      component: () => import('@/views/ApiTest.vue'),
      meta: {
        title: 'API集成测试'
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFound.vue'),
      meta: {
        title: '页面不存在'
      }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - CPS推广管理系统`
  }
  
  next()
})

export default router
