import type { AxiosError, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import { STORAGE_AUTHORIZE_KEY, useAuthorization } from '@/composables/common/authorization'
import { ContentTypeEnum, RequestEnum } from '@/config/enums/http-enums'
import router from '@/router'

/** 请求配置额外参数 */
export interface RequestConfigExtra {
  token?: boolean // 是否需要 token
  loading?: boolean // 是否loading效果
}

/** Axios 选项 */
interface AxiosOptions<T> {
  url: string
  params?: T
  data?: T
}

/** 响应体 */
export interface ResponseBody<T = any> {
  type: 'success' | 'error'
  data?: T
  message: string
  errors?: string[]
}

const instance = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API ?? '/',
  timeout: 60000,
  headers: {
    'Content-Type': ContentTypeEnum.JSON,
  },
})

/** 响应拦截器 */
function responseHandler(
  response: any,
): ResponseBody<any> | AxiosResponse<any> | Promise<any> | any {
  return response.data
}

/** 响应错误拦截 */
function errorHandler(error: AxiosError): Promise<any> {
  if (error.response) {
    const { status, data, statusText } = error.response as AxiosResponse<ResponseBody>

    const token = useAuthorization()
    if (status === 401) {
      // TODO 引入组件进行消息提示弹窗
      token.value = null
      // 跳转到登录页
      router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
    }
    else if (status === 403) {
      // TODO 引入组件进行消息提示弹窗
      console.log(403, '服务器拒绝访问')
    }
    else if (status === 404) {
      // TODO 引入组件进行消息提示弹窗
      console.log(404, '服务器资源不存在')
    }
    else if (status === 500) {
      // TODO 引入组件进行消息提示弹窗
      console.log(500, '服务器繁忙，请稍后重试')
    }
    else if (status === 422) {
      // TODO 引入组件进行消息提示弹窗
      console.log(422, '请求参数错误')
    }
    else {
      // TODO 引入组件进行消息提示弹窗
      console.log(`其他错误：${statusText}`, data?.message || error.response.statusText)
    }
  }
  return Promise.reject(error)
}

/** 请求拦截器 */
async function requestHandler(
  config: InternalAxiosRequestConfig & RequestConfigExtra,
): Promise<InternalAxiosRequestConfig> {
  const token = useAuthorization()
  if (token && config.token !== false) {
    config.headers.set(STORAGE_AUTHORIZE_KEY, `Bearer ${token.value}`)
  }

  if (config.loading) {
    // 开启loading效果
  }
  return config
}

instance.interceptors.request.use(requestHandler)
instance.interceptors.response.use(responseHandler, errorHandler)

export default instance

function instancePromise<R = any, T = any>(options: AxiosOptions<T> & RequestConfigExtra): Promise<ResponseBody<R>> {
  const { loading } = options
  return new Promise((resolve, reject) => {
    instance
      .request(options)
      .then((res) => {
        resolve(res as any)
      })
      .catch((e: Error | AxiosError) => {
        reject(e)
      })
      .finally(() => {
        if (loading) {
          /* 添加全局加载loading */
          // axiosLoading.closeLoading()
        }
      })
  })
}
export function useGet<R = any, T = any>(
  url: string,
  params?: T,
  config?: AxiosRequestConfig & RequestConfigExtra,
): Promise<ResponseBody<R>> {
  const options = {
    url,
    params,
    method: RequestEnum.GET,
    ...config,
  }
  return instancePromise<R, T>(options)
}

export function usePost<R = any, T = any>(
  url: string,
  data?: T,
  config?: AxiosRequestConfig & RequestConfigExtra,
): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.POST,
    ...config,
  }
  return instancePromise<R, T>(options)
}

export function usePut<R = any, T = any>(
  url: string,
  data?: T,
  config?: AxiosRequestConfig & RequestConfigExtra,
): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.PUT,
    ...config,
  }
  return instancePromise<R, T>(options)
}

export function useDelete<R = any, T = any>(
  url: string,
  data?: T,
  config?: AxiosRequestConfig & RequestConfigExtra,
): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.DELETE,
    ...config,
  }
  return instancePromise<R, T>(options)
}
