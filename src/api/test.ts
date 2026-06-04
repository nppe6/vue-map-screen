import { useGet } from '@/utils/request'

export function testApi() {
  return useGet('/test', undefined, { token: false })
}
