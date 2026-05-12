// 用户相关类型
export interface User {
  id: number
  username: string
  email?: string | null
  avatar?: string | null
  phone?: string | null
  role: 'USER' | 'ADMIN'
  createdAt: string
  updatedAt?: string
}

// 登录请求
export interface LoginRequest {
  username: string
  password: string
}

// 注册请求
export interface RegisterRequest {
  username: string
  password: string
  email?: string
  phone?: string
}

// 认证响应
export interface AuthResponse {
  code: number
  message: string
  data: {
    token: string
    user: User
  }
}

// 用户信息响应
export interface UserResponse {
  code: number
  message: string
  data: User
}

// 品牌类型
export interface Brand {
  id: number
  name: string
  logo?: string | null
  country?: string | null
  _count?: { cars: number }
  createdAt?: string
}

// 车型颜色
export interface CarColor {
  id: number
  carId: number
  name: string
  hexCode: string
  image?: string | null
}

// 车型分类（与后端 Prisma 枚举一致）
export type CarCategory = 'SEDAN' | 'SUV' | 'MPV' | 'SPORTS' | 'NEW_ENERGY'

// 车型状态
export type CarStatus = 'ACTIVE' | 'INACTIVE'

// 分类标签映射
export const categoryLabels: Record<CarCategory, string> = {
  SEDAN: '轿车',
  SUV: 'SUV',
  MPV: 'MPV',
  SPORTS: '跑车',
  NEW_ENERGY: '新能源',
}

// 车型类型（与后端 Prisma schema 对齐）
export interface Car {
  id: number
  brandId: number
  brand: Brand
  name: string
  category: CarCategory
  priceMin?: number | string | null
  priceMax?: number | string | null
  year?: number | null
  description?: string | null
  modelUrl?: string | null
  coverImage?: string | null
  images?: string[] | null
  engine?: string | null
  horsepower?: number | null
  torque?: number | null
  acceleration?: number | string | null
  topSpeed?: number | null
  rangeKm?: number | null
  batteryCapacity?: number | string | null
  wheelbase?: number | null
  length?: number | null
  width?: number | null
  height?: number | null
  isFeatured: boolean
  status: 'ACTIVE' | 'INACTIVE'
  colors: CarColor[]
  createdAt: string
  updatedAt: string
}

// 车型列表查询参数（与后端对齐）
export interface CarListParams {
  page?: number
  pageSize?: number
  brandId?: number
  category?: CarCategory
  keyword?: string
  priceMin?: number
  priceMax?: number
  sortBy?: 'price' | 'year' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
}

// 分页响应（与后端返回格式一致）
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

// API 通用响应
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

// 试驾预约
export interface TestDrive {
  id: number
  userId: number
  carId: number
  car: Car
  dealer?: string | null
  appointmentDate: string
  appointmentTime: string
  contactName?: string | null
  contactPhone?: string | null
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  remark?: string | null
  createdAt: string
  user?: { id: number; username: string; avatar?: string | null }
}

// 试驾预约请求
export interface TestDriveRequest {
  carId: number
  dealer: string
  appointmentDate: string
  appointmentTime: string
  contactName: string
  contactPhone: string
  remark?: string
}

// 试驾列表查询参数
export interface TestDriveListParams {
  status?: string
  carId?: number
  keyword?: string
  page?: number
  pageSize?: number
}

// 用户收藏
export interface Favorite {
  id: number
  userId: number
  carId: number
  car: Car
  createdAt: string
}

// 浏览历史
export interface ViewHistory {
  id: number
  userId: number
  carId: number
  car: Car
  createdAt: string
}

// 车型对比
export interface CompareItem {
  carId: number
  car: Car
  addedAt: string
}

// API 错误响应
export interface ApiError {
  message: string
  code?: string
  status?: number
}

// 管理员 - 用户列表项（含统计）
export interface AdminUserItem extends User {
  _count: {
    testDrives: number
    favorites: number
  }
}

// 管理员 - 用户详情
export interface AdminUserDetail extends AdminUserItem {
  favorites: Favorite[]
  testDrives: TestDrive[]
}

// 管理员 - 用户查询参数
export interface UserListParams {
  page?: number
  pageSize?: number
  keyword?: string
  role?: string
}

// 智能客服相关
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface ChatRequest {
  message: string
  conversationId?: string
  userId?: string
}
