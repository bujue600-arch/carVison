import { useState, useEffect, useCallback } from 'react'
import { Button, Input, DatePicker, Tag, Space, Avatar, Modal, message, Image } from 'antd'
import { SearchOutlined, UserOutlined, CheckCircleOutlined, CloseCircleOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { getTestDrives, getTestDriveStats, updateTestDriveStatus, deleteTestDrive } from '@/services/car'
import type { TestDrive, TestDriveListParams } from '@/types'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker

const statusTabs = [
  { key: '', label: '全部' },
  { key: 'PENDING', label: '待确认' },
  { key: 'CONFIRMED', label: '已确认' },
  { key: 'COMPLETED', label: '已完成' },
  { key: 'CANCELLED', label: '已取消' },
]

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  PENDING: { color: '#FAAD14', bg: 'rgba(250,173,20,0.15)', label: '待确认' },
  CONFIRMED: { color: '#1890FF', bg: 'rgba(24,144,255,0.15)', label: '已确认' },
  COMPLETED: { color: '#52C41A', bg: 'rgba(82,196,26,0.15)', label: '已完成' },
  CANCELLED: { color: '#8C8C8C', bg: 'rgba(140,140,140,0.15)', label: '已取消' },
}

const TestDriveManage = () => {
  const [list, setList] = useState<TestDrive[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState({ pending: 0, totalThisMonth: 0 })
  const [params, setParams] = useState<TestDriveListParams>({ page: 1, pageSize: 10 })
  const [statusFilter, setStatusFilter] = useState('')
  const [keyword, setKeyword] = useState('')
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null)

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getTestDrives(params)
      setList(data.list)
      setTotal(data.total)
    } catch {
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }, [params])

  const fetchStats = async () => {
    try {
      const data = await getTestDriveStats()
      setStats(data)
    } catch { /* ignore */ }
  }

  useEffect(() => { fetchStats() }, [])
  useEffect(() => { fetchList() }, [fetchList])

  const handleStatusChange = (key: string) => {
    setStatusFilter(key)
    setParams((prev) => ({ ...prev, status: key || undefined, page: 1 }))
  }

  const handleSearch = (value: string) => {
    setKeyword(value)
    setParams((prev) => ({ ...prev, keyword: value || undefined, page: 1 }))
  }

  const handleDateChange = (dates: any) => {
    setDateRange(dates)
    // 前端日期筛选暂不传后端，可后续扩展
  }

  const handleConfirm = (id: number) => {
    Modal.confirm({
      title: '确认订单',
      content: '确定要确认此试驾预约吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await updateTestDriveStatus(id, 'CONFIRMED')
          message.success('订单已确认')
          fetchList()
          fetchStats()
        } catch {
          message.error('操作失败')
        }
      },
    })
  }

  const handleComplete = (id: number) => {
    Modal.confirm({
      title: '完成订单',
      content: '确定要将此订单标记为已完成吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await updateTestDriveStatus(id, 'COMPLETED')
          message.success('订单已完成')
          fetchList()
          fetchStats()
        } catch {
          message.error('操作失败')
        }
      },
    })
  }

  const handleCancel = (id: number) => {
    Modal.confirm({
      title: '取消订单',
      icon: <ExclamationCircleOutlined style={{ color: '#FF4D4F' }} />,
      content: '确定要取消此试驾预约吗？此操作不可撤销。',
      okText: '确定取消',
      okButtonProps: { danger: true },
      cancelText: '返回',
      onOk: async () => {
        try {
          await updateTestDriveStatus(id, 'CANCELLED')
          message.success('订单已取消')
          fetchList()
          fetchStats()
        } catch {
          message.error('操作失败')
        }
      },
    })
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '删除订单',
      icon: <ExclamationCircleOutlined style={{ color: '#FF4D4F' }} />,
      content: '确定要删除此订单吗？删除后不可恢复。',
      okText: '确定删除',
      okButtonProps: { danger: true },
      cancelText: '返回',
      onOk: async () => {
        try {
          await deleteTestDrive(id)
          message.success('订单已删除')
          fetchList()
          fetchStats()
        } catch {
          message.error('删除失败')
        }
      },
    })
  }

  // 前端日期范围过滤
  const filteredList = dateRange && dateRange[0] && dateRange[1]
    ? list.filter((item) => {
        const d = dayjs(item.appointmentDate)
        return d.isAfter(dateRange[0]!.startOf('day')) && d.isBefore(dateRange[1]!.endOf('day'))
      })
    : list

  const renderActions = (record: TestDrive) => {
    const items: React.ReactNode[] = []
    if (record.status === 'PENDING') {
      items.push(
        <Button key="confirm" type="link" size="small" style={{ color: '#1890FF' }} onClick={() => handleConfirm(record.id)}>
          确认
        </Button>,
        <Button key="cancel" type="link" size="small" danger onClick={() => handleCancel(record.id)}>
          取消
        </Button>,
      )
    }
    if (record.status === 'CONFIRMED') {
      items.push(
        <Button key="complete" type="link" size="small" style={{ color: '#52C41A' }} onClick={() => handleComplete(record.id)}>
          完成
        </Button>,
        <Button key="cancel" type="link" size="small" danger onClick={() => handleCancel(record.id)}>
          取消
        </Button>,
      )
    }
    items.push(
      <Button key="delete" type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>
        删除
      </Button>,
    )
    return <Space size={0}>{items}</Space>
  }

  return (
    <div>
      {/* 页面标题 + 统计 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-[#F5F5F5] m-0">试驾订单管理</h1>
        <div className="flex items-center gap-4 text-sm">
          <span style={{ color: '#FAAD14' }}>待确认 {stats.pending} 单</span>
          <span className="text-[#8C8C8C]">本月 {stats.totalThisMonth} 单</span>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        {/* 状态标签 */}
        <div className="flex items-center gap-1">
          {statusTabs.map((tab) => (
            <Button
              key={tab.key}
              size="small"
              style={
                statusFilter === tab.key
                  ? { background: 'rgba(192,163,102,0.15)', borderColor: '#C0A366', color: '#C0A366' }
                  : { borderColor: '#262626', color: '#8C8C8C' }
              }
              onClick={() => handleStatusChange(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <Input
          placeholder="搜索用户名或车型"
          prefix={<SearchOutlined style={{ color: '#595959' }} />}
          style={{ width: 220, background: '#1A1A1A', borderColor: '#262626' }}
          allowClear
          value={keyword}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <RangePicker
          style={{ background: '#1A1A1A', borderColor: '#262626' }}
          placeholder={['开始日期', '结束日期']}
          onChange={handleDateChange}
        />
      </div>

      {/* 订单表格 */}
      <div style={{ background: '#1A1A1A', borderRadius: 12, overflow: 'hidden' }}>
        {/* 表头 */}
        <div
          className="grid items-center px-4 text-xs text-[#8C8C8C]"
          style={{
            gridTemplateColumns: '70px 140px 200px 120px 110px 90px 90px 150px 180px',
            height: 44,
            background: '#141414',
            borderBottom: '1px solid #262626',
          }}
        >
          <span>订单ID</span>
          <span>用户</span>
          <span>车型</span>
          <span>经销商</span>
          <span>预约日期</span>
          <span>时间</span>
          <span>状态</span>
          <span>创建时间</span>
          <span>操作</span>
        </div>

        {/* 表体 */}
        {loading ? (
          <div className="flex items-center justify-center text-[#595959]" style={{ height: 400 }}>
            加载中...
          </div>
        ) : filteredList.length === 0 ? (
          <div className="flex items-center justify-center text-[#595959]" style={{ height: 400 }}>
            暂无数据
          </div>
        ) : (
          filteredList.map((item) => {
            const sc = statusConfig[item.status]
            return (
              <div
                key={item.id}
                className="grid items-center px-4 text-sm"
                style={{
                  gridTemplateColumns: '70px 140px 200px 120px 110px 90px 90px 150px 180px',
                  minHeight: 60,
                  borderBottom: '1px solid #262626',
                  color: '#F5F5F5',
                }}
              >
                {/* 订单ID */}
                <span className="text-[#8C8C8C]">#{String(item.id).padStart(3, '0')}</span>

                {/* 用户 */}
                <div className="flex items-center gap-2 overflow-hidden">
                  <Avatar
                    size={28}
                    src={item.user?.avatar}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: 'rgba(192,163,102,0.2)', color: '#C0A366', flexShrink: 0 }}
                  />
                  <span className="truncate">{item.user?.username || '-'}</span>
                </div>

                {/* 车型 */}
                <div className="flex items-center gap-2 overflow-hidden">
                  {item.car?.coverImage ? (
                    <Image
                      src={item.car.coverImage}
                      width={40}
                      height={28}
                      style={{ objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                      preview={false}
                      fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/+F/PQAJhAN4kGk5RAAAAABJRU5ErkJggg=="
                    />
                  ) : (
                    <div
                      className="flex items-center justify-center text-xs text-[#595959]"
                      style={{ width: 40, height: 28, background: '#262626', borderRadius: 4, flexShrink: 0 }}
                    >
                      -
                    </div>
                  )}
                  <span className="truncate">
                    {item.car?.brand?.name} {item.car?.name}
                  </span>
                </div>

                {/* 经销商 */}
                <span className="truncate text-[#BFBFBF]">{item.dealer || '-'}</span>

                {/* 预约日期 */}
                <span className="text-[#BFBFBF]">{item.appointmentDate ? dayjs(item.appointmentDate).format('YYYY-MM-DD') : '-'}</span>

                {/* 时间 */}
                <span className="text-[#BFBFBF]">{item.appointmentTime || '-'}</span>

                {/* 状态 */}
                <Tag
                  style={{
                    background: sc.bg,
                    color: sc.color,
                    border: `1px solid ${sc.color}33`,
                    borderRadius: 4,
                    fontSize: 12,
                    lineHeight: '20px',
                    padding: '0 6px',
                    width: 'fit-content',
                  }}
                >
                  {sc.label}
                </Tag>

                {/* 创建时间 */}
                <span className="text-[#8C8C8C] text-xs">{dayjs(item.createdAt).format('YYYY-MM-DD HH:mm')}</span>

                {/* 操作 */}
                {renderActions(item)}
              </div>
            )
          })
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
    </div>
  )
}

export default TestDriveManage
