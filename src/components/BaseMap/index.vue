<!--
 - @author  xiaofangqing <xiao2313667401@163.com>
 - @date    2026/06/04 09:24
 -->

<script setup lang="ts">
const { bootstrap, container } = useMap()

tryOnMounted(async () => {
  await bootstrap()
})
</script>

<template>
  <div ref="container" class="w-full h-full" />
</template>

<style lang="scss" scoped></style>
