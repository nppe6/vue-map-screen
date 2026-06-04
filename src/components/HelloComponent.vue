<!--
 - @author  xiaofangqing <xiao2313667401@163.com>
 - @date    2026/04/07 14:40
 -->

<script setup lang='ts'>
defineProps<{
  name?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-4 rounded-2xl bg-white px-12 py-10 shadow-lg">
    <div class="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
      <i-mdi-hand-wave class="text-4xl" />
    </div>
    <div class="text-center">
      <h2 class="text-2xl font-bold text-gray-800">
        你好{{ name ? `，${name}` : '' }}！
      </h2>
      <p class="mt-1 text-gray-500">
        欢迎使用 Vue Template，开始你的开发之旅吧。
      </p>
    </div>
    <div class="flex gap-3">
      <a
        href="https://vuejs.org"
        target="_blank"
        class="flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2
               text-sm font-medium text-gray-700 transition hover:bg-primary-hover"
      >
        <i-mdi-book-open-variant class="text-base" />
        文档
      </a>
      <a
        href="https://github.com"
        target="_blank"
        class="flex items-center gap-1.5 rounded-lg border border-gray-200
               px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
      >
        <i-ant-design-github-filled class="text-base" />
        GitHub
      </a>
    </div>
  </div>
</template>
