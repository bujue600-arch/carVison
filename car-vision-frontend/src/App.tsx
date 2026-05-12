import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/layout/AdminLayout'
import PrivateRoute from './components/PrivateRoute'
import Home from './pages/Home'
import CarList from './pages/CarList'
import CarDetail from './pages/CarDetail'
import Compare from './pages/Compare'
import Login from './pages/Login'
import Register from './pages/Register'
import UserCenter from './pages/UserCenter'
import Dashboard from './pages/admin/Dashboard'
import CarManage from './pages/admin/CarManage'
import BrandManage from './pages/admin/BrandManage'
import TestDriveManage from './pages/admin/TestDriveManage'
import UserManage from './pages/admin/UserManage'
import { useAuthStore } from './stores/useAuthStore'

// 仅开发环境加载的测试页面
const isDev = import.meta.env.DEV
const ModelTest = isDev ? lazy(() => import('./pages/ModelTest')) : null

function App() {
  const { token, fetchUser } = useAuthStore()

  // 页面刷新时，如果有 token 则重新获取用户信息
  useEffect(() => {
    if (token) {
      fetchUser()
    }
  }, [token, fetchUser])

  return (
    <Routes>
      {/* 带有 Header 和 Footer 的布局 */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="cars" element={<CarList />} />
        <Route path="car/:id" element={<CarDetail />} />
        <Route path="compare" element={<Compare />} />
        <Route path="user" element={<PrivateRoute><UserCenter /></PrivateRoute>} />
        <Route path="user/favorites" element={<PrivateRoute><UserCenter /></PrivateRoute>} />
        <Route path="user/history" element={<PrivateRoute><UserCenter /></PrivateRoute>} />
        <Route path="user/drives" element={<PrivateRoute><UserCenter /></PrivateRoute>} />
      </Route>

      {/* 无布局的页面 */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 管理后台 */}
      <Route path="/admin" element={<PrivateRoute adminOnly><AdminLayout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="cars" element={<CarManage />} />
        <Route path="brands" element={<BrandManage />} />
        <Route path="orders" element={<TestDriveManage />} />
        <Route path="users" element={<UserManage />} />
      </Route>

      {/* 开发环境测试页面 */}
      {isDev && ModelTest && (
        <Route
          path="/dev/model-test"
          element={
            <Suspense fallback={<div className="min-h-screen bg-[#111] flex items-center justify-center text-white/40">加载中...</div>}>
              <ModelTest />
            </Suspense>
          }
        />
      )}
    </Routes>
  )
}

export default App
