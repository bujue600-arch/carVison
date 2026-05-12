import { useState, useEffect, useCallback } from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import { Tabs, Button, Modal, Form, Input, Pagination, message, Popconfirm } from 'antd'
import {
  HeartOutlined,
  HistoryOutlined,
  CarOutlined,
  LogoutOutlined,
  EditOutlined,
  CloseCircleFilled,
  ClockCircleOutlined,
  CalendarOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '@/stores/useAuthStore'
import { getFavorites, removeFavorite, getHistory, clearHistory, getTestDrives, cancelTestDrive } from '@/services/car'
import { updateProfile } from '@/services/auth'
import { uploadImage } from '@/services/car'
import type { Favorite, ViewHistory, TestDrive } from '@/types'

const UserCenter = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, updateUser } = useAuthStore()

  const [activeTab, setActiveTab] = useState('favorites')
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [form] = Form.useForm()

  // 数据状态
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [favTotal, setFavTotal] = useState(0)
  const [favPage, setFavPage] = useState(1)
  const [favLoading, setFavLoading] = useState(false)

  const [history, setHistory] = useState<ViewHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const [testDrives, setTestDrives] = useState<TestDrive[]>([])
  const [drivesLoading, setDrivesLoading] = useState(false)
  const [drivesTotal, setDrivesTotal] = useState(0)
  const [drivesPage, setDrivesPage] = useState(1)

  // 根据路径确定当前 tab
  useEffect(() => {
    const path = location.pathname
    if (path.includes('favorites')) setActiveTab('favorites')
    else if (path.includes('history')) setActiveTab('history')
    else if (path.includes('drives')) setActiveTab('drives')
    else setActiveTab('favorites')
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    navigate(`/user/${key}`)
  }

  // ========== 收藏 ==========
  const loadFavorites = useCallback(async (page = 1) => {
    setFavLoading(true)
    try {
      const res = await getFavorites({ page, pageSize: 12 })
      setFavorites(res.list)
      setFavTotal(res.total)
      setFavPage(page)
    } catch {
      // silent
    } finally {
      setFavLoading(false)
    }
  }, [])

  const handleRemoveFavorite = async (favId: number, e?: React.MouseEvent) => {
    e?.stopPropagation()
    try {
      await removeFavorite(favId)
      message.success('已取消收藏')
      loadFavorites(favPage)
    } catch {
      message.error('操作失败')
    }
  }

  // ========== 历史 ==========
  const loadHistory = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const res = await getHistory()
      setHistory(res.list)
    } catch {
      // silent
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const handleClearHistory = async () => {
    try {
      await clearHistory()
      message.success('已清空浏览历史')
      setHistory([])
    } catch {
      message.error('操作失败')
    }
  }

  // ========== 试驾 ==========
  const loadTestDrives = useCallback(async (page = 1) => {
    setDrivesLoading(true)
    try {
      const res = await getTestDrives({ page, pageSize: 10 })
      setTestDrives(res.list)
      setDrivesTotal(res.total)
      setDrivesPage(page)
    } catch {
      // silent
    } finally {
      setDrivesLoading(false)
    }
  }, [])

  const handleCancelDrive = async (id: number) => {
    try {
      await cancelTestDrive(id)
      message.success('已取消预约')
      loadTestDrives()
    } catch {
      message.error('操作失败')
    }
  }

  // 加载数据
  useEffect(() => {
    if (activeTab === 'favorites') loadFavorites()
    else if (activeTab === 'history') loadHistory()
    else if (activeTab === 'drives') loadTestDrives()
  }, [activeTab, loadFavorites, loadHistory, loadTestDrives])

  // ========== 编辑资料 ==========
  const openEditModal = () => {
    form.setFieldsValue({ email: user?.email || '', phone: user?.phone || '' })
    setEditModalOpen(true)
  }

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields()
      setEditLoading(true)
      const res = await updateProfile(values)
      updateUser(res.data)
      message.success('资料更新成功')
      setEditModalOpen(false)
    } catch {
      // validation or api error
    } finally {
      setEditLoading(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      message.error('图片大小不能超过 2MB')
      return
    }
    setAvatarUploading(true)
    try {
      const { url } = await uploadImage(file)
      await updateProfile({ avatar: url })
      updateUser({ avatar: url })
      message.success('头像更新成功')
    } catch {
      message.error('上传失败')
    } finally {
      setAvatarUploading(false)
    }
  }

  // 时间格式化
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    const diffHour = Math.floor(diffMs / 3600000)
    const diffDay = Math.floor(diffMs / 86400000)

    if (diffMin < 1) return '刚刚'
    if (diffMin < 60) return `${diffMin}分钟前`
    if (diffHour < 24) return `${diffHour}小时前`
    if (diffDay < 7) return `${diffDay}天前`
    return date.toLocaleDateString('zh-CN')
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }

  // 价格格式化
  const formatPrice = (min?: number | string | null, max?: number | string | null) => {
    const n = Number(min)
    const m = Number(max)
    if (!n && !m) return '暂无报价'
    if (n === m || !m) return `${n}万`
    return `${n}-${m}万`
  }

  // 试驾状态标签
  const driveStatusTag = (status: TestDrive['status']) => {
    const map: Record<TestDrive['status'], { color: string; text: string }> = {
      PENDING: { color: '#FAAD14', text: '待确认' },
      CONFIRMED: { color: '#1890FF', text: '已确认' },
      COMPLETED: { color: '#52C41A', text: '已完成' },
      CANCELLED: { color: '#8C8C8C', text: '已取消' },
    }
    const cfg = map[status]
    return (
      <span
        className="inline-block px-2.5 py-0.5 rounded text-xs font-medium"
        style={{ backgroundColor: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}40` }}
      >
        {cfg.text}
      </span>
    )
  }

  // ========== 左侧用户卡片 ==========
  const UserCard = () => (
    <div className="bg-[#141414] rounded-xl overflow-hidden flex-shrink-0 w-full lg:w-[280px]">
      {/* 顶部金色渐变条 */}
      <div
        className="h-1"
        style={{ background: 'linear-gradient(90deg, #C0A366, #D4B87A, #C0A366)' }}
      />
      <div className="p-6 flex flex-col items-center">
        {/* 头像 */}
        <div className="relative mb-4 group">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#C0A366]/30">
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#C0A366] to-[#A08B52] flex items-center justify-center text-2xl font-bold text-[#0A0A0A]">
                {user?.username?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
          {/* 头像上传覆盖层 */}
          <label className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
            <span className="text-xs text-white">{avatarUploading ? '上传中...' : '更换头像'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
              disabled={avatarUploading}
            />
          </label>
        </div>

        {/* 用户名 */}
        <h2 className="text-lg font-bold text-[#F5F5F5] mb-1">{user?.username || '用户'}</h2>

        {/* 角色标签 */}
        <span
          className="inline-block px-3 py-0.5 rounded-full text-xs font-medium mb-5"
          style={{
            backgroundColor: user?.role === 'ADMIN' ? 'rgba(192,163,102,0.15)' : 'rgba(140,140,140,0.15)',
            color: user?.role === 'ADMIN' ? '#C0A366' : '#8C8C8C',
            border: `1px solid ${user?.role === 'ADMIN' ? 'rgba(192,163,102,0.3)' : 'rgba(140,140,140,0.2)'}`,
          }}
        >
          {user?.role === 'ADMIN' ? '管理员' : '普通用户'}
        </span>

        {/* 信息列表 */}
        <div className="w-full space-y-3 mb-6">
          {[
            { label: '邮箱', value: user?.email || '未设置' },
            { label: '手机', value: user?.phone || '未设置' },
            { label: '注册时间', value: user?.createdAt ? formatDate(user.createdAt) : '-' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span className="text-[#8C8C8C]">{item.label}</span>
              <span className="text-[#F5F5F5]">{item.value}</span>
            </div>
          ))}
        </div>

        {/* 编辑资料按钮 */}
        <Button
          block
          icon={<EditOutlined />}
          onClick={openEditModal}
          className="mb-3"
          style={{
            borderColor: '#333',
            color: '#F5F5F5',
            background: 'transparent',
          }}
        >
          编辑资料
        </Button>

        {/* 退出登录 */}
        <button
          onClick={handleLogout}
          className="text-[#FF4D4F] text-sm hover:underline bg-transparent border-none cursor-pointer flex items-center gap-1"
        >
          <LogoutOutlined />
          退出登录
        </button>
      </div>
    </div>
  )

  // ========== 收藏卡片 ==========
  const FavoritesTab = () => (
    <div>
      {favLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#C0A366] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <HeartOutlined className="text-5xl text-[#333] mb-4" />
          <p className="text-[#8C8C8C] mb-4">还没有收藏任何车型</p>
          <Link to="/cars" className="btn-brand inline-block">
            去逛逛
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="bg-[#141414] border border-[#262626] rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:border-[#C0A366]/40 hover:shadow-lg hover:shadow-[#C0A366]/5 group"
                onClick={() => navigate(`/car/${fav.carId}`)}
              >
                {/* 封面图 */}
                <div className="relative h-40 overflow-hidden bg-[#1A1A1A]">
                  {fav.car.coverImage ? (
                    <img
                      src={fav.car.coverImage}
                      alt={fav.car.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#333]">
                      <CarOutlined className="text-3xl" />
                    </div>
                  )}
                  {/* 取消收藏按钮 */}
                  <button
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-[#FF4D4F] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                    onClick={(e) => handleRemoveFavorite(fav.id, e)}
                  >
                    <CloseCircleFilled />
                  </button>
                </div>
                {/* 信息 */}
                <div className="p-4">
                  <p className="text-xs text-[#8C8C8C] mb-1">{fav.car.brand?.name}</p>
                  <h3 className="text-sm font-semibold text-[#F5F5F5] mb-2 truncate">{fav.car.name}</h3>
                  <p className="text-[#C0A366] font-medium text-sm">
                    {formatPrice(fav.car.priceMin, fav.car.priceMax)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {favTotal > 12 && (
            <div className="flex justify-center mt-6">
              <Pagination
                current={favPage}
                total={favTotal}
                pageSize={12}
                onChange={loadFavorites}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  )

  // ========== 浏览历史 ==========
  const HistoryTab = () => (
    <div>
      {historyLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#C0A366] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <ClockCircleOutlined className="text-5xl text-[#333] mb-4" />
          <p className="text-[#8C8C8C] mb-4">暂无浏览记录</p>
          <Link to="/cars" className="btn-brand inline-block">
            去逛逛
          </Link>
        </div>
      ) : (
        <>
          <div className="flex justify-end mb-4">
            <Popconfirm
              title="确定要清空所有浏览记录吗？"
              onConfirm={handleClearHistory}
              okText="确定"
              cancelText="取消"
              overlayClassName="user-center-popconfirm"
            >
              <button className="text-[#FF4D4F] text-sm bg-transparent border-none cursor-pointer hover:underline flex items-center gap-1">
                <DeleteOutlined />
                清空历史
              </button>
            </Popconfirm>
          </div>
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 bg-[#141414] border border-[#262626] rounded-lg cursor-pointer transition-all duration-200 hover:border-[#C0A366]/30 hover:bg-[#1A1A1A]"
                onClick={() => navigate(`/car/${item.carId}`)}
              >
                {/* 缩略图 */}
                <div className="w-[60px] h-[45px] rounded overflow-hidden flex-shrink-0 bg-[#1A1A1A]">
                  {item.car.coverImage ? (
                    <img src={item.car.coverImage} alt={item.car.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#333]">
                      <CarOutlined />
                    </div>
                  )}
                </div>
                {/* 信息 */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#8C8C8C]">{item.car.brand?.name}</p>
                  <p className="text-sm text-[#F5F5F5] truncate">{item.car.name}</p>
                </div>
                {/* 价格 */}
                <div className="text-sm text-[#C0A366] font-medium flex-shrink-0 hidden sm:block">
                  {formatPrice(item.car.priceMin, item.car.priceMax)}
                </div>
                {/* 时间 */}
                <div className="text-xs text-[#595959] flex-shrink-0 w-20 text-right">
                  {formatTime(item.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )

  // ========== 试驾 ==========
  const TestDrivesTab = () => (
    <div>
      {drivesLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#C0A366] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : testDrives.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <CalendarOutlined className="text-5xl text-[#333] mb-4" />
          <p className="text-[#8C8C8C] mb-4">暂无试驾预约</p>
          <Link to="/cars" className="btn-brand inline-block">
            去预约
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {testDrives.map((drive) => (
              <div
                key={drive.id}
                className="bg-[#141414] border border-[#262626] rounded-xl p-4 transition-all duration-200 hover:border-[#262626]/80"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* 车型信息 */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-[#1A1A1A]">
                      {drive.car.coverImage ? (
                        <img src={drive.car.coverImage} alt={drive.car.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#333]">
                          <CarOutlined />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#8C8C8C]">{drive.car.brand?.name}</p>
                      <p className="text-sm font-medium text-[#F5F5F5] truncate">{drive.car.name}</p>
                    </div>
                  </div>

                  {/* 经销商 */}
                  <div className="flex-shrink-0">
                    <p className="text-xs text-[#595959]">经销商</p>
                    <p className="text-sm text-[#F5F5F5]">{drive.dealer || '-'}</p>
                  </div>

                  {/* 预约时间 */}
                  <div className="flex-shrink-0">
                    <p className="text-xs text-[#595959]">预约时间</p>
                    <p className="text-sm text-[#F5F5F5]">
                      {drive.appointmentDate} {drive.appointmentTime}
                    </p>
                  </div>

                  {/* 状态 */}
                  <div className="flex-shrink-0">{driveStatusTag(drive.status)}</div>

                  {/* 操作 */}
                  <div className="flex-shrink-0">
                    {(drive.status === 'PENDING' || drive.status === 'CONFIRMED') && (
                      <Popconfirm
                        title="确定要取消这个预约吗？"
                        onConfirm={() => handleCancelDrive(drive.id)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <button className="text-[#FF4D4F] text-xs bg-transparent border-none cursor-pointer hover:underline">
                          取消预约
                        </button>
                      </Popconfirm>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {drivesTotal > 10 && (
            <div className="flex justify-center mt-6">
              <Pagination
                current={drivesPage}
                total={drivesTotal}
                pageSize={10}
                onChange={loadTestDrives}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  )

  // ========== Tab 配置 ==========
  const tabItems = [
    {
      key: 'favorites',
      label: (
        <span className="flex items-center gap-2">
          <HeartOutlined />
          <span>我的收藏</span>
          {favTotal > 0 && (
            <span className="ml-1 px-1.5 py-0 rounded-full text-xs bg-[#C0A366]/15 text-[#C0A366]">
              {favTotal}
            </span>
          )}
        </span>
      ),
      children: <FavoritesTab />,
    },
    {
      key: 'history',
      label: (
        <span className="flex items-center gap-2">
          <HistoryOutlined />
          <span>浏览历史</span>
        </span>
      ),
      children: <HistoryTab />,
    },
    {
      key: 'drives',
      label: (
        <span className="flex items-center gap-2">
          <CarOutlined />
          <span>我的试驾</span>
        </span>
      ),
      children: <TestDrivesTab />,
    },
  ]

  return (
    <div className="min-h-screen py-8 animate-fade-in">
      <div className="container-main">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 左侧用户卡片 */}
          <UserCard />

          {/* 右侧内容区 */}
          <div className="flex-1 min-w-0">
            <div className="bg-[#141414] border border-[#262626] rounded-xl p-5">
              <Tabs
                activeKey={activeTab}
                items={tabItems}
                onChange={handleTabChange}
                className="user-center-tabs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 编辑资料 Modal */}
      <Modal
        title="编辑资料"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={handleEditSubmit}
        confirmLoading={editLoading}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item label="用户名">
            <Input value={user?.username} disabled />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[{ pattern: /^1\d{10}$/, message: '请输入有效的手机号' }]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 用户中心 Tabs 样式覆盖 */}
      <style>{`
        .user-center-tabs .ant-tabs-nav::before {
          border-bottom-color: #262626 !important;
        }
        .user-center-tabs .ant-tabs-tab {
          color: #8C8C8C !important;
          font-size: 14px;
        }
        .user-center-tabs .ant-tabs-tab-active .ant-tabs-tab-btn,
        .user-center-tabs .ant-tabs-tab:hover .ant-tabs-tab-btn {
          color: #C0A366 !important;
        }
        .user-center-tabs .ant-tabs-ink-bar {
          background-color: #C0A366 !important;
        }
        .user-center-popconfirm .ant-popconfirm-inner {
          background-color: #1A1A1A !important;
          border: 1px solid #262626 !important;
        }
        .user-center-popconfirm .ant-popconfirm-message-title {
          color: #F5F5F5 !important;
        }
      `}</style>
    </div>
  )
}

export default UserCenter
