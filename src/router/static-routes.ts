import type { RouteRecordRaw } from 'vue-router'
import BlankLayout from '@/layouts/blank.vue'
import DefaultLayout from '@/layouts/default.vue'

export const ROOT_ROUTE_REDIRECT_PATH = '/'

export const screenRoutes: RouteRecordRaw[] = [
  {
    path: '',
    name: 'home',
    component: () => import('@/views/home/index.vue'),
    meta: { title: '首页', requiresAuth: true },
  },
  {
    path: 'example',
    name: 'example',
    component: () => import('@/views/example/index.vue'),
    meta: { title: '模板', requiresAuth: true },
  },
]

export const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'auth',
    component: BlankLayout,
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/views/login/index.vue'),
        meta: { title: '登录' },
      },
    ],
  },
  {
    path: '/',
    name: 'screen',
    component: DefaultLayout,
    children: screenRoutes,
  },
  {
    path: '/redirect/:path(.*)',
    name: 'redirect',
    component: () => import('@/views/common/redirect.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/common/error.vue'),
    meta: { title: '页面不存在' },
  },
]

export default staticRoutes
