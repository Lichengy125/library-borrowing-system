import { createRouter, createWebHashHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/books',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'books',
        name: 'books',
        component: () => import('@/views/books/BookListView.vue'),
        meta: { title: '图书检索' },
      },
      {
        path: 'book/:id',
        name: 'book-detail',
        component: () => import('@/views/books/BookDetailView.vue'),
        props: true,
        meta: { title: '图书详情' },
      },
      {
        path: 'center',
        component: () => import('@/views/center/CenterView.vue'),
        redirect: '/center/borrowed',
        meta: { title: '个人中心', roles: ['reader'] },
        children: [
          {
            path: 'profile',
            name: 'profile',
            component: () => import('@/views/center/ProfileView.vue'),
            meta: { title: '个人资料' },
          },
          {
            path: 'borrowed',
            name: 'borrowed',
            component: () => import('@/views/center/BorrowedView.vue'),
            meta: { title: '我的借阅' },
          },
        ],
      },
      {
        path: 'admin/books',
        name: 'admin-books',
        component: () => import('@/views/admin/AdminBooksView.vue'),
        meta: { title: '藏书管理', roles: ['admin'] },
      },
      {
        path: 'admin/records',
        name: 'admin-records',
        component: () => import('@/views/admin/AdminRecordsView.vue'),
        meta: { title: '借阅台账', roles: ['admin'] },
      },
      {
        path: 'admin/dashboard',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
        meta: { title: '统计面板', roles: ['admin'] },
      },
    ],
  },
  {
    path: '/m',
    component: () => import('@/layouts/MobileLayout.vue'),
    redirect: '/m/books',
    meta: { requiresAuth: true, roles: ['reader'] },
    children: [
      {
        path: 'books',
        name: 'mobile-books',
        component: () => import('@/views/mobile/MobileBooksView.vue'),
        meta: { title: '移动检索' },
      },
      {
        path: 'book/:id',
        name: 'mobile-book-detail',
        component: () => import('@/views/mobile/MobileBookDetailView.vue'),
        props: true,
        meta: { title: '移动详情' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/books',
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(
    (route) => route.meta.requiresAuth,
  )
  const allowedRoles = to.matched
    .flatMap((route) => route.meta.roles || [])

  if (requiresAuth && !userStore.isLoggedIn) {
    ElMessage.warning('请先登录后继续访问')
    next({
      path: '/login',
      query: { redirect: to.fullPath },
    })
    return
  }

  if (to.path === '/login' && userStore.isLoggedIn) {
    next(userStore.homePath)
    return
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(userStore.role)
  ) {
    ElMessage.warning('当前账号无权访问该页面')
    next(userStore.homePath)
    return
  }

  next()
})

export default router
