export const useUserStore = defineStore('user-store', () => {
  const userInfo = ref<any | undefined>()
  const token = useAuthorization()

  const setUserInfo = (info: any | undefined) => {
    userInfo.value = info
  }

  const setToken = (val: string | null) => {
    token.value = val
  }

  return {
    userInfo,
    token,
    setUserInfo,
    setToken,

  }
})
