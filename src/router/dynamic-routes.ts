import type { RouteRecordRaw } from 'vue-router'
import DefaultLayout from '@/layouts/default.vue'
import { ROOT_ROUTE_REDIRECT_PATH, screenRoutes } from './static-routes'

// Compatibility export: this project now uses static route groups instead of menu-driven dynamic routes.
const dynamicRoutes: RouteRecordRaw[] = screenRoutes

export const rootRouter: RouteRecordRaw = {
  path: '/',
  name: 'screen',
  redirect: ROOT_ROUTE_REDIRECT_PATH,
  component: DefaultLayout,
  children: dynamicRoutes,
}

export default dynamicRoutes
