<script setup lang="ts"></script>

<template>
  <main class="home-screen">
    <section class="left-column">
      <WidgetPanel title="模板使用一" />
      <WidgetPanel title="模板使用二" />
      <WidgetPanel title="模板使用三" />
    </section>
    <!-- 中间内容 需要在左右两侧面板之下 -->
    <BaseMap />
    <section class="right-column">
      <WidgetPanel title="模板使用一" />
      <WidgetPanel title="模板使用二" />
      <WidgetPanel title="模板使用三" />
    </section>
  </main>
</template>

<style lang="scss" scoped>
.home-screen {
  position: relative;
  width: 100%;
  height: 100%;
}

.left-column {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 999;
  box-sizing: border-box;
  display: grid;
  grid-template-rows: repeat(3, calc((100% - 40px) / 3));
  grid-gap: 20px;
  width: 420px;
  height: calc(100% - 20px);
}
.right-column {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 999;
  box-sizing: border-box;
  display: grid;
  grid-template-rows: repeat(3, calc((100% - 40px) / 3));
  grid-gap: 20px;
  width: 420px;
  height: calc(100% - 20px);
}
</style>
