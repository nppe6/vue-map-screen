import type { Router } from 'vue-router'

export const allowList = ['/login', '/error', '/401', '/404', '/403', '/redirect']
export const loginPath = '/login'

function isAllowPath(path: string) {
  return allowList.some(item => path === item || path.startsWith(`${item}/`))
}

export function setupRouterGuard(router: Router) {
  const token = useAuthorization()

  router.beforeEach((to) => {
    if (!token.value && !isAllowPath(to.path)) {
      return {
        path: loginPath,
        query: {
          redirect: to.fullPath,
        },
      }
    }

    if (token.value && to.path === loginPath) {
      return '/'
    }

    return true
  })

  router.afterEach((to) => {
    const title = typeof to.meta.title === 'string' ? to.meta.title : ''
    if (title) {
      document.title = title
    }
  })
}
