<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-950 text-white">
    <div class="text-center">
      <h1 class="text-3xl font-semibold">
        页面不存在
      </h1>
      <p class="mt-3 text-sm text-gray-300">
        请检查访问地址，或返回首页继续浏览。
      </p>
      <button
        class="mt-6 rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        type="button"
        @click="router.replace('/')"
      >
        返回首页
      </button>
    </div>
  </div>
</template>
