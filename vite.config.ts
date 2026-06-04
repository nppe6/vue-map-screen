import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AutoImport from 'unplugin-auto-import/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/vite'
import Components from 'unplugin-vue-components/vite'

import { defineConfig, loadEnv } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'

const baseSrc = fileURLToPath(new URL('./src', import.meta.url))
const GEOJSON_PROXY_PREFIX_RE = /^\/geojson/

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 读取当前环境变量，比如开发环境 `.env.development` 或生产环境 `.env.production`
  // eslint-disable-next-line node/prefer-global/process
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [
      vue(),
      vueJsx(),
      vueDevTools(),
      AutoImport({
        imports: ['vue', 'vue-router', 'vue-i18n', '@vueuse/core', 'pinia'],
        resolvers: [IconsResolver()],
        dts: 'types/auto-imports.d.ts',
        dirs: ['src/stores', 'src/composables/**'],
      }),
      Components({
        // resolvers: [AntdvResolver()],
        resolvers: [IconsResolver()],
        dts: 'types/components.d.ts',
        dirs: ['src/components'],
      }),
      Icons({ autoInstall: true }),
      tailwindcss(),
    ],
    resolve: {
      alias: [
        {
          find: 'lodash',
          replacement: 'lodash-es',
        },
        {
          find: '~',
          replacement: baseSrc,
        },
        {
          find: '@',
          replacement: baseSrc,
        },
      ],
    },
    build: {
      chunkSizeWarningLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia', '@vueuse/core'],
          },
        },
      },
    },
    server: {
      port: 6678,
      proxy: {
        // 表示当请求到 /api 就代理到如下地址
        [env.VITE_APP_BASE_API]: {
          target: env.VITE_APP_BASE_URL,
          // 跨域请求携带cookie
          changeOrigin: true,
          // 关闭 websockets
          ws: false,
          // url 重写删除`/api`
          // rewrite: (path: string) => path.replace(/^\/api/, ''),
        },
        '/geojson': {
          target: 'https://geo.datav.aliyun.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(GEOJSON_PROXY_PREFIX_RE, ''),
        },
      },
    },
  }
})
