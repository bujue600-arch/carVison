import { useState, useEffect, useCallback } from 'react'
import { Button, Input, Select, Tag, Avatar, Modal, message, Image } from 'antd'
import { SearchOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons'
import { getAdminUsers, getAdminUserDetail } from '@/services/car'
import type { AdminUserItem, AdminUserDetail, UserListParams } from '@/types'
import dayjs from 'dayjs'

const roleTabs = [
  { value: '', label: '全部' },
  { value: 'USER', label: '普通用户' },
  { value: 'ADMIN', label: '管理员' },
]

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  PENDING: { color: '#FAAD14', bg: 'rgba(250,173,20,0.15)', label: '待确认' },
  CONFIRMED: { color: '#1890FF', bg: 'rgba(24,144,255,0.15)', label: '已确认' },
  COMPLETED: { color: '#52C41A', bg: 'rgba(82,196,26,0.15)', label: '已完成' },
  CANCELLED: { color: '#8C8C8C', bg: 'rgba(140,140,140,0.15)', label: '已取消' },
}

const UserManage = () => {
  const [list, setList] = useState<AdminUserItem[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [params, setParams] = useState<UserListParams>({ page: 1, pageSize: 10 })
  const [keyword, setKeyword] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailUser, setDetailUser] = useState<AdminUserDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getAdminUsers(params)
      setList(data.list)
      setTotal(data.total)
    } catch {
      message.error('获取用户列表失败')
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => { fetchList() }, [fetchList])

  const handleSearch = (value: string) => {
    setKeyword(value)
    setParams((prev) => ({ ...prev, keyword: value || undefined, page: 1 }))
  }

  const handleRoleChange = (value: string) => {
    setRoleFilter(value)
    setParams((prev) => ({ ...prev, role: value || undefined, page: 1 }))
  }

  const handleViewDetail = async (id: number) => {
    setDetailOpen(true)
    setDetailLoading(true)
    try {
      const data = await getAdminUserDetail(id)
      setDetailUser(data)
    } catch {
      message.error('获取用户详情失败')
      setDetailOpen(false)
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div>
      {/* 页面标题 + 统计 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-[#F5F5F5] m-0">用户管理</h1>
        <span className="text-sm text-[#8C8C8C]">共 {total} 位用户</span>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        <Input
          placeholder="搜索用户名或邮箱"
          prefix={<SearchOutlined style={{ color: '#595959' }} />}
          style={{ width: 260, background: '#1A1A1A', borderColor: '#262626' }}
          allowClear
          value={keyword}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <div className="flex items-center gap-1">
          {roleTabs.map((tab) => (
            <Button
              key={tab.value}
              size="small"
              style={
                roleFilter === tab.value
                  ? { background: 'rgba(192,163,102,0.15)', borderColor: '#C0A366', color: '#C0A366' }
                  : { borderColor: '#262626', color: '#8C8C8C' }
              }
              onClick={() => handleRoleChange(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {/* 用户表格 */}
      <div style={{ background: '#1A1A1A', borderRadius: 12, overflow: 'hidden' }}>
        {/* 表头 */}
        <div
          className="grid items-center px-4 text-xs text-[#8C8C8C]"
          style={{
            gridTemplateColumns: '70px 60px 120px 200px 140px 90px 150px 100px 100px',
            height: 44,
            background: '#141414',
            borderBottom: '1px solid #262626',
          }}
        >
          <span>ID</span>
          <span>头像</span>
          <span>用户名</span>
          <span>邮箱</span>
          <span>手机号</span>
          <span>角色</span>
          <span>注册时间</span>
          <span>试驾预约</span>
          <span>操作</span>
        </div>

        {/* 表体 */}
        {loading ? (
          <div className="flex items-center justify-center text-[#595959]" style={{ height: 400 }}>
            加载中...
          </div>
        ) : list.length === 0 ? (
          <div className="flex items-center justify-center text-[#595959]" style={{ height: 400 }}>
            暂无数据
          </div>
        ) : (
          list.map((user) => (
            <div
              key={user.id}
              className="grid items-center px-4 text-sm"
              style={{
                gridTemplateColumns: '70px 60px 120px 200px 140px 90px 150px 100px 100px',
                minHeight: 56,
                borderBottom: '1px solid #262626',
                color: '#F5F5F5',
              }}
            >
              {/* ID */}
              <span className="text-[#8C8C8C]">{user.id}</span>

              {/* 头像 */}
              <Avatar
                size={32}
                src={user.avatar}
                icon={<UserOutlined />}
                style={{ backgroundColor: 'rgba(192,163,102,0.2)', color: '#C0A366' }}
              >
                {user.username?.charAt(0)?.toUpperCase()}
              </Avatar>

              {/* 用户名 */}
              <span className="truncate">{user.username}</span>

              {/* 邮箱 */}
              <span className="truncate text-[#BFBFBF]">{user.email || '-'}</span>

              {/* 手机号 */}
              <span className="text-[#BFBFBF]">{user.phone || '-'}</span>

              {/* 角色 */}
              <Tag
                style={{
                  background: user.role === 'ADMIN' ? 'rgba(192,163,102,0.15)' : 'rgba(140,140,140,0.15)',
                  color: user.role === 'ADMIN' ? '#C0A366' : '#8C8C8C',
                  border: `1px solid ${user.role === 'ADMIN' ? '#C0A36633' : '#8C8C8C33'}`,
                  borderRadius: 4,
                  fontSize: 12,
                  lineHeight: '20px',
                  padding: '0 6px',
                  width: 'fit-content',
                }}
              >
                {user.role === 'ADMIN' ? '管理员' : '普通用户'}
              </Tag>

              {/* 注册时间 */}
              <span className="text-[#8C8C8C] text-xs">{dayjs(user.createdAt).format('YYYY-MM-DD HH:mm')}</span>

              {/* 试驾预约数 */}
              <span className="text-[#BFBFBF]">{user._count?.testDrives || 0}</span>

              {/* 操作 */}
              <Button
                type="link"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => handleViewDetail(user.id)}
              >
                查看
              </Button>
            </div>
          ))
        )}
      </div>

      {/* 分页 */}
      {total > 10 && (
        <div className="flex justify-end mt-4">
          <div className="flex items-center gap-2 text-sm text-[#8C8C8C]">
            <span>共 {total} 条</span>
            <span>|</span>
            <span>第 {params.page} / {Math.ceil(total / (params.pageSize || 10))} 页</span>
            <Button
              size="small"
              disabled={params.page <= 1}
              style={{ borderColor: '#262626', color: '#8C8C8C' }}
              onClick={() => setParams((prev) => ({ ...prev, page: (prev.page || 1) - 1 }))}
            >
              上一页
            </Button>
            <Button
              size="small"
              disabled={(params.page || 1) >= Math.ceil(total / (params.pageSize || 10))}
              style={{ borderColor: '#262626', color: '#8C8C8C' }}
              onClick={() => setParams((prev) => ({ ...prev, page: (prev.page || 1) + 1 }))}
            >
              下一页
            </Button>
          </div>
        </div>
      )}

      {/* 用户详情 Modal */}
      <Modal
        open={detailOpen}
        onCancel={() => { setDetailOpen(false); setDetailUser(null) }}
        footer={null}
        width={640}
        title={<span style={{ color: '#F5F5F5' }}>用户详情</span>}
        styles={{ header: { background: '#1A1A1A' }, body: { background: '#1A1A1A' }, mask: { background: 'rgba(0,0,0,0.6)' } }}
      >
        {detailLoading ? (
          <div className="flex items-center justify-center text-[#595959]" style={{ height: 200 }}>
            加载中...
          </div>
        ) : detailUser ? (
          <div className="space-y-5">
            {/* 基本信息 */}
            <div className="flex items-center gap-4">
              <Avatar
                size={56}
                src={detailUser.avatar}
                icon={<UserOutlined />}
                style={{ backgroundColor: 'rgba(192,163,102,0.2)', color: '#C0A366' }}
              >
                {detailUser.username?.charAt(0)?.toUpperCase()}
              </Avatar>
              <div>
                <div className="text-lg text-[#F5F5F5] font-medium">{detailUser.username}</div>
                <Tag
                  style={{
                    background: detailUser.role === 'ADMIN' ? 'rgba(192,163,102,0.15)' : 'rgba(140,140,140,0.15)',
                    color: detailUser.role === 'ADMIN' ? '#C0A366' : '#8C8C8C',
                    border: `1px solid ${detailUser.role === 'ADMIN' ? '#C0A36633' : '#8C8C8C33'}`,
                    borderRadius: 4,
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  {detailUser.role === 'ADMIN' ? '管理员' : '普通用户'}
                </Tag>
              </div>
            </div>

            {/* 详细字段 */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[#8C8C8C]">邮箱：</span>
                <span className="text-[#F5F5F5]">{detailUser.email || '-'}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">手机号：</span>
                <span className="text-[#F5F5F5]">{detailUser.phone || '-'}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">注册时间：</span>
                <span className="text-[#F5F5F5]">{dayjs(detailUser.createdAt).format('YYYY-MM-DD HH:mm')}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">试驾预约：</span>
                <span className="text-[#F5F5F5]">{detailUser._count?.testDrives || 0} 次</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">收藏数：</span>
                <span className="text-[#F5F5F5]">{detailUser._count?.favorites || 0} 辆</span>
              </div>
            </div>

            {/* 收藏列表 */}
            {detailUser.favorites && detailUser.favorites.length > 0 && (
              <div>
                <div className="text-sm text-[#8C8C8C] mb-2">最近收藏</div>
                <div className="space-y-2">
                  {detailUser.favorites.map((fav) => (
                    <div key={fav.id} className="flex items-center gap-3 p-2 rounded" style={{ background: '#141414' }}>
                      {fav.car?.coverImage ? (
                        <Image
                          src={fav.car.coverImage}
                          width={48}
                          height={34}
                          style={{ objectFit: 'cover', borderRadius: 4 }}
                          preview={false}
                        />
                      ) : (
                        <div
                          className="flex items-center justify-center text-xs text-[#595959]"
                          style={{ width: 48, height: 34, background: '#262626', borderRadius: 4 }}
                        >
                          -
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-[#F5F5F5] truncate">
                          {fav.car?.brand?.name} {fav.car?.name}
                        </div>
                        <div className="text-xs text-[#8C8C8C]">
                          {dayjs(fav.createdAt).format('YYYY-MM-DD')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 试驾列表 */}
            {detailUser.testDrives && detailUser.testDrives.length > 0 && (
              <div>
                <div className="text-sm text-[#8C8C8C] mb-2">最近试驾预约</div>
                <div className="space-y-2">
                  {detailUser.testDrives.map((td) => {
                    const sc = statusConfig[td.status]
                    return (
                      <div key={td.id} className="flex items-center gap-3 p-2 rounded" style={{ background: '#141414' }}>
                        {td.car?.coverImage ? (
                          <Image
                            src={td.car.coverImage}
                            width={48}
                            height={34}
                            style={{ objectFit: 'cover', borderRadius: 4 }}
                            preview={false}
                          />
                        ) : (
                          <div
                            className="flex items-center justify-center text-xs text-[#595959]"
                            style={{ width: 48, height: 34, background: '#262626', borderRadius: 4 }}
                          >
                            -
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-[#F5F5F5] truncate">
                            {td.car?.brand?.name} {td.car?.name}
                          </div>
                          <div className="text-xs text-[#8C8C8C]">
                            {dayjs(td.appointmentDate).format('YYYY-MM-DD')} {td.appointmentTime}
                          </div>
                        </div>
                        <Tag
                          style={{
                            background: sc.bg,
                            color: sc.color,
                            border: `1px solid ${sc.color}33`,
                            borderRadius: 4,
                            fontSize: 11,
                            lineHeight: '18px',
                            padding: '0 5px',
                          }}
                        >
                          {sc.label}
                        </Tag>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 空状态 */}
            {(!detailUser.favorites || detailUser.favorites.length === 0) &&
             (!detailUser.testDrives || detailUser.testDrives.length === 0) && (
              <div className="text-center text-[#595959] text-sm py-4">
                暂无收藏和试驾记录
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}

export default UserManage
