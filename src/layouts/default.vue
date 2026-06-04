<script setup lang="ts">
import { setupAutofit, teardownAutofit } from '@/plugins/autofit'
import { Layout } from './components'

const { loading } = useTurbine()

onMounted(() => {
  setupAutofit()
})

onBeforeUnmount(() => {
  teardownAutofit()
})
</script>

<template>
  <div id="screen-root">
    <Layout :loading="loading">
      <template #middle>
        <router-view />
      </template>
    </Layout>
  </div>
</template>
