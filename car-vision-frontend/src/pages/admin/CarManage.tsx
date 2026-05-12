import { useState, useEffect, useCallback } from 'react'
import { Table, Button, Input, Select, Tag, Space, Popconfirm, Image, message } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getCars, deleteCar, getBrands } from '@/services/car'
import type { Car, Brand, CarCategory, CarListParams } from '@/types'
import { categoryLabels } from '@/types'
import CarForm from './CarForm'

const CarManage = () => {
  const [cars, setCars] = useState<Car[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [params, setParams] = useState<CarListParams>({ page: 1, pageSize: 10 })
  const [formOpen, setFormOpen] = useState(false)
  const [editingCar, setEditingCar] = useState<Car | null>(null)

  const fetchCars = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCars(params)
      setCars(data.list)
      setTotal(data.total)
    } catch {
      message.error('获取车型列表失败')
    } finally {
      setLoading(false)
    }
  }, [params])

  const fetchBrands = async () => {
    try {
      const data = await getBrands()
      setBrands(data)
    } catch { /* ignore */ }
  }

  useEffect(() => {
    fetchBrands()
  }, [])

  useEffect(() => {
    fetchCars()
  }, [fetchCars])

  const handleDelete = async (id: number) => {
    try {
      await deleteCar(id)
      message.success('删除成功')
      fetchCars()
    } catch {
      message.error('删除失败')
    }
  }

  const handleEdit = (car: Car) => {
    setEditingCar(car)
    setFormOpen(true)
  }

  const handleAdd = () => {
    setEditingCar(null)
    setFormOpen(true)
  }

  const handleFormClose = (refresh?: boolean) => {
    setFormOpen(false)
    setEditingCar(null)
    if (refresh) fetchCars()
  }

  const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({
    value,
    label,
  }))

  const columns = [
    {
      title: '封面图',
      dataIndex: 'coverImage',
      key: 'coverImage',
      width: 80,
      render: (url: string | null) =>
        url ? (
          <Image
            src={url}
            width={56}
            height={42}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/+F/PQAJhAN4kGk5RAAAAABJRU5ErkJggg=="
            preview={false}
          />
        ) : (
          <div
            className="w-14 h-[42px] rounded flex items-center justify-center text-xs text-[#595959]"
            style={{ background: '#262626' }}
          >
            无图
          </div>
        ),
    },
    {
      title: '车型名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '品牌',
      dataIndex: ['brand', 'name'],
      key: 'brand',
      width: 100,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 80,
      render: (cat: CarCategory) => (
        <Tag color="blue">{categoryLabels[cat] || cat}</Tag>
      ),
    },
    {
      title: '价格区间',
      key: 'price',
      width: 160,
      render: (_: any, record: Car) => {
        if (!record.priceMin && !record.priceMax) return '-'
        const min = record.priceMin ? Number(record.priceMin).toFixed(2) : '?'
        const max = record.priceMax ? Number(record.priceMax).toFixed(2) : '?'
        return `${min} - ${max} 万`
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === 'ACTIVE' ? 'green' : 'default'}>
          {status === 'ACTIVE' ? '上架' : '下架'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: Car) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此车型吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {/* 顶部操作栏 */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <Input
          placeholder="搜索车型名称"
          prefix={<SearchOutlined style={{ color: '#595959' }} />}
          style={{ width: 240, background: '#1A1A1A', borderColor: '#262626' }}
          allowClear
          onChange={(e) => setParams((prev) => ({ ...prev, keyword: e.target.value || undefined, page: 1 }))}
        />
        <Select
          placeholder="选择分类"
          style={{ width: 140 }}
          allowClear
          options={categoryOptions}
          onChange={(value) => setParams((prev) => ({ ...prev, category: value as CarCategory, page: 1 }))}
        />
        <Select
          placeholder="选择品牌"
          style={{ width: 140 }}
          allowClear
          options={brands.map((b) => ({ value: b.id, label: b.name }))}
          onChange={(value) => setParams((prev) => ({ ...prev, brandId: value, page: 1 }))}
        />
        <div className="flex-1" />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增车型
        </Button>
      </div>

      {/* 表格 */}
      <Table
        columns={columns}
        dataSource={cars}
        rowKey="id"
        loading={loading}
        pagination={{
          current: params.page,
          pageSize: params.pageSize,
          total,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, pageSize) => setParams((prev) => ({ ...prev, page, pageSize })),
        }}
        style={{ background: '#1A1A1A', borderRadius: 12 }}
      />

      {/* 车型表单弹窗 */}
      <CarForm
        open={formOpen}
        car={editingCar}
        brands={brands}
        onClose={handleFormClose}
      />
    </div>
  )
}

export default CarManage
