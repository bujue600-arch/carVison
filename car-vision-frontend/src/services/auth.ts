import api from './api'
import { LoginRequest, RegisterRequest, AuthResponse, UserResponse, User } from '@/types'

// 登录
export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data)
  return response.data
}

// 注册
export const register = async (data: RegisterRequest): Promise<{ code: number; message: string; data: { id: number; username: string } }> => {
  const response = await api.post('/auth/register', data)
  return response.data
}

// 获取当前用户信息
export const getCurrentUser = async (): Promise<UserResponse> => {
  const response = await api.get<UserResponse>('/auth/me')
  return response.data
}

// 更新用户信息
export const updateProfile = async (data: Pick<User, 'email' | 'phone' | 'avatar'>): Promise<UserResponse> => {
  const response = await api.put<UserResponse>('/auth/profile', data)
  return response.data
}
