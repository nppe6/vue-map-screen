<script setup lang="ts">
import LayoutFooter from './LayoutFooter.vue'
import LayoutHeader from './LayoutHeader.vue'
import LayoutLoading from './LayoutLoading.vue'

interface PropsType {
  loading: {
    total: number // 全部
    loaded: number // 已加载
    isLoading: boolean // 执行状态
  }
}
defineProps<PropsType>()

const container = ref(null)
</script>
<template>
  <div class="layout">
    <LayoutHeader />
    <LayoutFooter v-show="!loading.isLoading" />
    <div class="layout-main">
      <div ref="container" class="main-middle">
        <LayoutLoading :loading="loading" />
        <div class="main-content">
          <slot name="middle" />
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.layout {
  width: 100%;
  height: 100%;
  background-color: #000;
  .layout-main {
    position: relative;
    width: 100%;
    height: calc(100% - 80px);
    background-color: #05326a;
    background-image: url(@/assets/images/grid_bg_01.png);
    background-repeat: repeat;
    .main-middle {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 2;
      width: 100%;
      height: 100%;
      &::before {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        content: '';
        background-image: radial-gradient(circle, transparent 30%, #000 70%);
      }
      .main-content {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
