export function useTurbine() {
  const current = ref('')

  const loading = reactive({
    total: 0, // 一共多少个模型
    loaded: 0, // 已加载模型
    isLoading: false, // 执行状态
  })

  return {
    loading,
    current,
  }
}

export default useTurbine
