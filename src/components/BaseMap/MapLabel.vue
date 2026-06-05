<!--
 - @author  xiaofangqing <xiao2313667401@163.com>
 - @date    2026/06/05 10:12
 -->

<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <div class="map-label-anchor">
    <div class="map-label">
      {{ name }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
.map-label-anchor {
  pointer-events: none;
}

.map-label {
  color: #fff;
  font-size: 16px;
  text-shadow: 1px 1px 2px #047cd6;
  white-space: nowrap;
  animation:
    map-label-enter 480ms ease-out both,
    map-label-glow 2.4s ease-in-out infinite;

  .map-label {
    color: #fff;
    font-size: 12px;
    text-shadow: 1px 1px 2px #047cd6;
    white-space: nowrap;
    pointer-events: none;
    animation:
      map-label-enter 480ms ease-out both,
      map-label-glow 2.4s ease-in-out infinite;
  }

  @keyframes map-label-enter {
    from {
      opacity: 0;
      transform: translateY(6px) scale(0.92);
    }

    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes map-label-glow {
    0%,
    100% {
      text-shadow: 0 0 4px #047cd6;
    }

    50% {
      text-shadow: 0 0 10px #5aa8ff;
    }
  }
}
</style>
