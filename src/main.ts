import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import { setupRouterGuard } from './router/router-guard'
import 'normalize.css'
import '@/assets/styles/main.css'

async function bootstrap() {
  const app = createApp(App)
  // 挂载pinia
  app.use(createPinia().use(piniaPluginPersistedstate))
  // 挂载路由
  app.use(router)
  // TODO 挂载 路由守卫 以及 权限相关内容
  setupRouterGuard(router)

  // 等待路由全部加载完成
  await router.isReady()
  // TODO 挂载自定义指令 app.directive('xx',xx)

  app.mount('#app')
}

bootstrap()
