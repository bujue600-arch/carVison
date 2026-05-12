import api from './api'
import type { Car, Brand, CarListParams, PaginatedResponse, ApiResponse, CarColor, Favorite, ViewHistory, TestDrive, TestDriveRequest, TestDriveListParams, AdminUserItem, AdminUserDetail, UserListParams } from '@/types'

// ========== 车型接口 ==========

export async function getCars(params?: CarListParams) {
  const res = await api.get<ApiResponse<PaginatedResponse<Car>>>('/cars', { params })
  return res.data.data
}

export { getCars as getCarList }

export async function getFeaturedCars() {
  const res = await api.get<ApiResponse<Car[]>>('/cars/featured')
  return res.data.data
}

export async function getCompareCars(ids: number[]) {
  const res = await api.get<ApiResponse<Car[]>>('/cars/compare', {
    params: { ids: ids.join(',') },
  })
  return res.data.data
}

export async function getCarDetail(id: number) {
  const res = await api.get<ApiResponse<Car>>(`/cars/${id}`)
  return res.data.data
}

export async function getRelatedCars(id: number) {
  const res = await api.get<ApiResponse<Car[]>>(`/cars/${id}/related`)
  return res.data.data
}

export async function createCar(data: Partial<Car> & { colors?: Partial<CarColor>[] }) {
  const res = await api.post<ApiResponse<Car>>('/cars', data)
  return res.data.data
}

export async function updateCar(id: number, data: Partial<Car> & { colors?: Partial<CarColor>[] }) {
  const res = await api.put<ApiResponse<Car>>(`/cars/${id}`, data)
  return res.data.data
}

export async function deleteCar(id: number) {
  const res = await api.delete<ApiResponse<Car>>(`/cars/${id}`)
  return res.data.data
}

// ========== 品牌接口 ==========

export async function getBrands() {
  const res = await api.get<ApiResponse<Brand[]>>('/brands')
  return res.data.data
}

export async function createBrand(data: Partial<Brand>) {
  const res = await api.post<ApiResponse<Brand>>('/brands', data)
  return res.data.data
}

export async function updateBrand(id: number, data: Partial<Brand>) {
  const res = await api.put<ApiResponse<Brand>>(`/brands/${id}`, data)
  return res.data.data
}

export async function deleteBrand(id: number) {
  const res = await api.delete<ApiResponse<Brand>>(`/brands/${id}`)
  return res.data.data
}

// ========== 上传接口 ==========

export async function uploadImage(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post<ApiResponse<{ url: string }>>('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

// ========== 收藏接口 ==========

export async function getFavorites(params?: { page?: number; pageSize?: number }) {
  const res = await api.get<ApiResponse<PaginatedResponse<Favorite>>>('/favorites', { params })
  return res.data.data
}

export async function addFavorite(carId: number) {
  const res = await api.post<ApiResponse<Favorite>>('/favorites', { carId })
  return res.data.data
}

export async function removeFavorite(id: number) {
  const res = await api.delete<ApiResponse<null>>(`/favorites/${id}`)
  return res.data.data
}

export async function removeFavoriteByCarId(carId: number) {
  const res = await api.delete<ApiResponse<null>>(`/favorites/car/${carId}`)
  return res.data.data
}

export async function checkFavorite(carId: number) {
  const res = await api.get<ApiResponse<{ isFavorite: boolean; favoriteId?: number }>>(`/favorites/check/${carId}`)
  return res.data.data
}

// ========== 浏览历史接口 ==========

export async function getHistory(params?: { page?: number }) {
  const res = await api.get<ApiResponse<PaginatedResponse<ViewHistory>>>('/history', { params })
  return res.data.data
}

export async function addHistory(carId: number) {
  const res = await api.post<ApiResponse<ViewHistory>>('/history', { carId })
  return res.data.data
}

export async function clearHistory() {
  const res = await api.delete<ApiResponse<null>>('/history')
  return res.data.data
}

export async function removeHistory(id: number) {
  const res = await api.delete<ApiResponse<null>>(`/history/${id}`)
  return res.data.data
}

// ========== 试驾接口 ==========

export async function getTestDrives(params?: TestDriveListParams) {
  const res = await api.get<ApiResponse<PaginatedResponse<TestDrive>>>('/test-drives', { params })
  return res.data.data
}

export async function createTestDrive(data: TestDriveRequest) {
  const res = await api.post<ApiResponse<TestDrive>>('/test-drives', data)
  return res.data.data
}

export async function updateTestDriveStatus(id: number, status: string) {
  const res = await api.patch<ApiResponse<TestDrive>>(`/test-drives/${id}/status`, { status })
  return res.data.data
}

export async function cancelTestDrive(id: number) {
  const res = await api.patch<ApiResponse<TestDrive>>(`/test-drives/${id}/cancel`)
  return res.data.data
}

export async function deleteTestDrive(id: number) {
  const res = await api.delete<ApiResponse<null>>(`/test-drives/${id}`)
  return res.data.data
}

export async function getTestDriveStats() {
  const res = await api.get<ApiResponse<{ pending: number; totalThisMonth: number }>>('/test-drives/stats')
  return res.data.data
}

// ========== 管理员 - 用户接口 ==========

export async function getAdminUsers(params?: UserListParams) {
  const res = await api.get<ApiResponse<PaginatedResponse<AdminUserItem>>>('/users', { params })
  return res.data.data
}

export async function getAdminUserDetail(id: number) {
  const res = await api.get<ApiResponse<AdminUserDetail>>(`/users/${id}`)
  return res.data.data
}

// ========== 公共统计接口 ==========

export async function getPublicStats() {
  const res = await api.get<ApiResponse<{ totalCars: number; totalBrands: number; totalUsers: number }>>('/stats/public')
  return res.data.data
}
