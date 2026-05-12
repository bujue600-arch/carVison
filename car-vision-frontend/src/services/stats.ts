import api from './api'
import type { ApiResponse } from '@/types'

export interface StatsOverview {
  totalUsers: number
  totalCars: number
  totalTestDrives: number
  monthTestDrives: number
  monthNewUsers: number
  totalFavorites: number
  monthViews: number
  trends: {
    users: number
    testDrives: number
    views: number
  }
}

export interface StatsTrend {
  dates: string[]
  testDrives: number[]
  newUsers: number[]
  views: number[]
}

export interface HotCar {
  id: number
  name: string
  brand: string
  coverImage: string | null
  viewCount: number
  favoriteCount: number
  testDriveCount: number
}

export interface CategoryDistribution {
  categories: Array<{
    name: string
    count: number
  }>
}

export async function getStatsOverview() {
  const res = await api.get<ApiResponse<StatsOverview>>('/stats/overview')
  return res.data.data
}

export async function getStatsTrend(days: number = 7) {
  const res = await api.get<ApiResponse<StatsTrend>>('/stats/trend', { params: { days } })
  return res.data.data
}

export async function getHotCars() {
  const res = await api.get<ApiResponse<{ cars: HotCar[] }>>('/stats/hot-cars')
  return res.data.data
}

export async function getCategoryDistribution() {
  const res = await api.get<ApiResponse<CategoryDistribution>>('/stats/category-distribution')
  return res.data.data
}
