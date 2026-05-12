import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/useAuthStore'

// 创建 Axios 实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status } = error.response

      // 处理 401 未授权
      if (status === 401) {
        const { logout } = useAuthStore.getState()
        logout()
        // 跳转到登录页
        window.location.href = '/login'
      }

      // 处理 403 禁止访问
      if (status === 403) {
        console.error('没有权限访问该资源')
      }

      // 处理 500 服务器错误
      if (status === 500) {
        console.error('服务器错误，请稍后重试')
      }
    } else if (error.request) {
      console.error('网络错误，请检查网络连接')
    }

    return Promise.reject(error)
  }
)

export default api
