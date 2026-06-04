export const STORAGE_AUTHORIZE_KEY = 'Authorization'

/** 全局状态管理 - 授权信息 */
export const useAuthorization = createGlobalState(() => useStorage<null | string>(STORAGE_AUTHORIZE_KEY, null))
