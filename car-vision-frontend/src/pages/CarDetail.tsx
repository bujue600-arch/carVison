import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Button, Image, Tabs, Spin, Empty, Modal, Form, Input, Select, DatePicker, message } from 'antd'
import {
  CarOutlined,
  SwapOutlined,
  CalendarOutlined,
  ArrowLeftOutlined,
  EyeOutlined,
  PictureOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCarDetail, getRelatedCars, addHistory, createTestDrive } from '@/services/car'
import Car3DViewer from '@/components/three/Car3DViewer'
import FavoriteButton from '@/components/common/FavoriteButton'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCompareStore } from '@/stores/useCompareStore'
import type { Car, CarCategory } from '@/types'

const CATEGORY_MAP: Record<CarCategory, string> = {
  SEDAN: '轿车',
  SUV: 'SUV',
  MPV: 'MPV',
  SPORTS: '跑车',
  NEW_ENERGY: '新能源',
}

const DEALER_OPTIONS = [
  '北京朝阳4S店',
  '上海浦东4S店',
  '广州天河4S店',
  '深圳南山4S店',
  '成都武侯4S店',
  '杭州滨江4S店',
]

const TIME_SLOTS = Array.from({ length: 18 }, (_, i) => {
  const hour = Math.floor(i / 2) + 9
  const minute = i % 2 === 0 ? '00' : '30'
  return `${hour.toString().padStart(2, '0')}:${minute}`
})

function fmtPrice(min?: number | string | null, max?: number | string | null) {
  const lo = min != null ? Number(min) : null
  const hi = max != null ? Number(max) : null
  if (lo == null && hi == null) return '暂无报价'
  if (lo != null && hi != null && lo !== hi) {
    return `¥${lo.toFixed(2)} - ${hi.toFixed(2)}万`
  }
  return `¥${(lo ?? hi!).toFixed(2)}万起`
}

function SpecCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#1A1A1A] rounded-lg p-4 text-center">
      <div className="text-text-primary font-semibold text-lg">{value}</div>
      <div className="text-text-tertiary text-xs mt-1">{label}</div>
    </div>
  )
}

function ParamRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-3 border-b border-[#1A1A1A]">
      <span className="text-text-tertiary text-sm">{label}</span>
      <span className="text-text-primary text-sm">{value}</span>
    </div>
  )
}

const CarDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addCar, carIds } = useCompareStore()
  const [car, setCar] = useState<Car | null>(null)
  const [relatedCars, setRelatedCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [selectedColorHex, setSelectedColorHex] = useState<string>('')
  const [view3D, setView3D] = useState(false)
  const [activeTab, setActiveTab] = useState('basic')
  const [showHint, setShowHint] = useState(true)
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // 试驾预约弹窗
  const [testDriveOpen, setTestDriveOpen] = useState(false)
  const [testDriveLoading, setTestDriveLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [testDriveForm] = Form.useForm()

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setActiveImage(0)
    setSelectedColor('')
    setActiveTab('basic')
    setShowHint(true)

    if (hintTimerRef.current) {
      clearTimeout(hintTimerRef.current)
      hintTimerRef.current = null
    }

    const controller = new AbortController()

    getCarDetail(Number(id))
      .then((data) => {
        if (controller.signal.aborted) return
        setCar(data)
        setView3D(!!data.modelUrl)
        if (data.colors?.length) {
          setSelectedColor(data.colors[0].name)
          setSelectedColorHex(data.colors[0].hexCode)
        }
        // 获取同品牌其他车型（独立接口，不依赖全量列表）
        return getRelatedCars(Number(id))
      })
      .then((related) => {
        if (controller.signal.aborted) return
        setRelatedCars(related ?? [])
      })
      .catch(() => {
        if (controller.signal.aborted) return
        message.error('车型信息加载失败，请稍后重试')
        setCar(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current)
      }
    }
  }, [id])

  // 记录浏览历史（登录用户）
  const historyRecorded = useRef(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  useEffect(() => {
    if (!id || !isAuthenticated || historyRecorded.current) return
    historyRecorded.current = true
    addHistory(Number(id)).catch(() => {})
  }, [id, isAuthenticated])

  // 3D操作提示 3秒后自动淡出
  useEffect(() => {
    if (view3D && car?.modelUrl) {
      setShowHint(true)
      hintTimerRef.current = setTimeout(() => setShowHint(false), 3000)
    }
    return () => {
      if (hintTimerRef.current) {
        clearTimeout(hintTimerRef.current)
        hintTimerRef.current = null
      }
    }
  }, [view3D, car?.modelUrl])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    )
  }

  if (!car) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Empty description="车型不存在" />
      </div>
    )
  }

  // 图片列表
  const images: string[] = []
  if (car.coverImage) images.push(car.coverImage)
  if (car.images?.length) {
    car.images.forEach((img) => {
      if (img && img !== car.coverImage) images.push(img)
    })
  }
  // 如果没有图片，使用占位
  if (images.length === 0) images.push('')

  // 核心参数
  const coreSpecs: { label: string; value: string }[] = []
  if (car.horsepower) coreSpecs.push({ label: '马力', value: `${car.horsepower} Ps` })
  if (car.acceleration) coreSpecs.push({ label: '0-100km/h', value: `${car.acceleration} s` })
  if (car.category === 'NEW_ENERGY' && car.rangeKm) {
    coreSpecs.push({ label: '续航', value: `${car.rangeKm} km` })
  } else if (car.topSpeed) {
    coreSpecs.push({ label: '最高时速', value: `${car.topSpeed} km/h` })
  }
  if (car.wheelbase) coreSpecs.push({ label: '轴距', value: `${car.wheelbase} mm` })

  // Tab 内容
  const basicParams: { label: string; value: string }[] = []
  if (car.engine) basicParams.push({ label: '发动机', value: car.engine })
  if (car.horsepower) basicParams.push({ label: '最大马力', value: `${car.horsepower} Ps` })
  if (car.torque) basicParams.push({ label: '最大扭矩', value: `${car.torque} N·m` })
  if (car.acceleration) basicParams.push({ label: '0-100km/h', value: `${car.acceleration} s` })
  if (car.topSpeed) basicParams.push({ label: '最高时速', value: `${car.topSpeed} km/h` })
  basicParams.push({ label: '车身类型', value: CATEGORY_MAP[car.category] })
  if (car.year) basicParams.push({ label: '年份', value: String(car.year) })

  const bodyParams: { label: string; value: string }[] = []
  if (car.length) bodyParams.push({ label: '车长', value: `${car.length} mm` })
  if (car.width) bodyParams.push({ label: '车宽', value: `${car.width} mm` })
  if (car.height) bodyParams.push({ label: '车高', value: `${car.height} mm` })
  if (car.wheelbase) bodyParams.push({ label: '轴距', value: `${car.wheelbase} mm` })

  const batteryParams: { label: string; value: string }[] = []
  if (car.rangeKm) batteryParams.push({ label: '续航里程', value: `${car.rangeKm} km` })
  if (car.batteryCapacity) batteryParams.push({ label: '电池容量', value: `${car.batteryCapacity} kWh` })

  const tabItems = [
    {
      key: 'basic',
      label: '基本参数',
      children: (
        <div className="mt-2">
          {basicParams.length > 0 ? (
            basicParams.map((p) => <ParamRow key={p.label} label={p.label} value={p.value} />)
          ) : (
            <p className="text-text-tertiary py-6 text-center">暂无基本参数数据</p>
          )}
        </div>
      ),
    },
    {
      key: 'body',
      label: '车身尺寸',
      children: (
        <div className="mt-2">
          {bodyParams.length > 0 ? (
            bodyParams.map((p) => <ParamRow key={p.label} label={p.label} value={p.value} />)
          ) : (
            <p className="text-text-tertiary py-6 text-center">暂无车身尺寸数据</p>
          )}
        </div>
      ),
    },
    ...(car.category === 'NEW_ENERGY'
      ? [
          {
            key: 'battery',
            label: '续航电池',
            children: (
              <div className="mt-2">
                {batteryParams.length > 0 ? (
                  batteryParams.map((p) => (
                    <ParamRow key={p.label} label={p.label} value={p.value} />
                  ))
                ) : (
                  <p className="text-text-tertiary py-6 text-center">暂无电池数据</p>
                )}
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'desc',
      label: '车型描述',
      children: (
        <div className="mt-2 text-text-secondary leading-relaxed whitespace-pre-line min-h-[120px]">
          {car.description || '暂无描述'}
        </div>
      ),
    },
  ]

  // 试驾预约
  const handleTestDriveClick = () => {
    if (!isAuthenticated) {
      Modal.confirm({
        title: '提示',
        content: '请先登录后再预约试驾',
        okText: '去登录',
        cancelText: '取消',
        onOk: () => navigate('/login', { state: { from: `/car/${id}` } }),
        styles: {
          header: { color: '#F5F5F5' },
          body: { color: '#8C8C8C' },
        },
      })
      return
    }
    testDriveForm.resetFields()
    setTestDriveOpen(true)
  }

  const handleTestDriveSubmit = async () => {
    try {
      const values = await testDriveForm.validateFields()
      setTestDriveLoading(true)
      await createTestDrive({
        carId: car!.id,
        dealer: values.dealer,
        appointmentDate: values.date.format('YYYY-MM-DD'),
        appointmentTime: values.time,
        contactName: values.contactName,
        contactPhone: values.contactPhone,
        remark: values.remark || undefined,
      })
      setTestDriveOpen(false)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 1500)
      message.success('预约成功！我们将尽快与您联系确认' + (isAuthenticated ? '，可在个人中心查看预约状态' : ''))
    } catch (err: any) {
      if (err?.response?.data?.message) {
        message.error(err.response.data.message)
      }
    } finally {
      setTestDriveLoading(false)
    }
  }

  return (
    <div className="min-h-screen animate-fade-in">
      <div className="container-main py-6">
        {/* 面包屑 */}
        <nav className="flex items-center gap-2 text-sm text-text-tertiary mb-6">
          <Link to="/" className="hover:text-text-primary transition-colors">
            首页
          </Link>
          <span>/</span>
          <Link to="/cars" className="hover:text-text-primary transition-colors">
            车型列表
          </Link>
          <span>/</span>
          <span className="text-text-primary">{car.name}</span>
        </nav>

        {/* ── 主内容区 ── */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 左侧：图片/3D区 */}
          <div className="lg:w-[60%]">
            {/* 3D/图片切换按钮 - 右上角 */}
            <div className="flex justify-end mb-3">
              <div className="inline-flex rounded-lg overflow-hidden border border-[#262626]">
                <button
                  onClick={() => setView3D(true)}
                  disabled={!car.modelUrl}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                    !car.modelUrl
                      ? 'text-[#555] cursor-not-allowed'
                      : view3D
                        ? 'bg-brand text-[#0A0A0A] font-medium'
                        : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <EyeOutlined /> 3D看车
                </button>
                <button
                  onClick={() => setView3D(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                    !view3D
                      ? 'bg-brand text-[#0A0A0A] font-medium'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <PictureOutlined /> 图片浏览
                </button>
              </div>
            </div>

            {/* 3D看车模式 */}
            <div
              className={`transition-opacity duration-300 ${
                view3D && car.modelUrl ? 'opacity-100' : 'opacity-0 hidden'
              }`}
            >
              <div className="h-[50vh] min-h-[350px] sm:h-[400px] lg:h-[560px] rounded-xl overflow-hidden">
                <Car3DViewer
                  modelUrl={car.modelUrl!}
                  coverImage={car.coverImage ?? undefined}
                  colors={car.colors.map((c) => ({ name: c.name, hexCode: c.hexCode }))}
                  currentColor={selectedColorHex}
                  onColorChange={(hex) => {
                    setSelectedColorHex(hex)
                    const matched = car.colors.find((c) => c.hexCode === hex)
                    if (matched) setSelectedColor(matched.name)
                  }}
                />
              </div>
              {/* 操作提示 */}
              <div
                className={`text-center mt-3 text-xs text-text-tertiary transition-opacity duration-1000 ${
                  showHint ? 'opacity-100' : 'opacity-0'
                }`}
              >
                鼠标左键拖拽旋转 · 滚轮缩放
              </div>
            </div>

            {/* 图片浏览模式 */}
            <div
              className={`transition-opacity duration-300 ${
                !view3D || !car.modelUrl ? 'opacity-100' : 'opacity-0 hidden'
              }`}
            >
              {/* 图片展示 */}
              <div className="bg-[#0D0D0D] rounded-xl overflow-hidden">
                {images[activeImage] ? (
                  <Image.PreviewGroup items={images.filter(Boolean)}>
                    <Image
                      src={images[activeImage]}
                      alt={car.name}
                      className="!max-h-[480px] w-full object-contain"
                      style={{ maxHeight: 480 }}
                      preview={{ mask: '点击预览大图' }}
                    />
                  </Image.PreviewGroup>
                ) : (
                  <div className="h-[400px] flex items-center justify-center">
                    <CarOutlined className="text-6xl text-[#333]" />
                  </div>
                )}
              </div>
              {/* 缩略图 */}
              {images.length > 1 && (
                <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                        activeImage === idx
                          ? 'border-brand'
                          : 'border-transparent hover:border-[#333]'
                      }`}
                    >
                      {img ? (
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#1A1A1A] flex items-center justify-center">
                          <CarOutlined className="text-text-tertiary" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：信息区 */}
          <div className="lg:w-[40%]">
            {/* 品牌 + 车名 */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                {car.brand?.logo && (
                  <img
                    src={car.brand.logo}
                    alt={car.brand.name}
                    className="w-6 h-6 object-contain"
                  />
                )}
                <span className="text-text-tertiary text-sm">{car.brand?.name}</span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">{car.name}</h1>
            </div>

            {/* 价格 */}
            <div className="mb-6">
              <span className="text-2xl lg:text-3xl font-bold text-brand">
                {fmtPrice(car.priceMin, car.priceMax)}
              </span>
            </div>

            {/* 分割线 */}
            <div className="h-px bg-[#262626] mb-6" />

            {/* 颜色选择器 */}
            {car.colors?.length > 0 && (
              <div className="mb-6">
                <div className="text-text-secondary text-sm mb-3">可选颜色</div>
                <div className="flex items-center gap-3">
                  {car.colors.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => {
                        setSelectedColor(color.name)
                        setSelectedColorHex(color.hexCode)
                      }}
                      className={`w-8 h-8 rounded-full transition-all duration-200 ${
                        selectedColor === color.name
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0A0A0A]'
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color.hexCode }}
                      title={color.name}
                    />
                  ))}
                </div>
                {selectedColor && (
                  <div className="text-text-tertiary text-xs mt-2">{selectedColor}</div>
                )}
              </div>
            )}

            {/* 核心参数速览 */}
            {coreSpecs.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-6">
                {coreSpecs.map((spec) => (
                  <SpecCard key={spec.label} label={spec.label} value={spec.value} />
                ))}
              </div>
            )}

            {/* 操作按钮 */}
            <div className="space-y-3">
              <Button
                type="primary"
                block
                size="large"
                icon={<CalendarOutlined />}
                className="!h-12 !text-base !font-medium"
                onClick={handleTestDriveClick}
              >
                预约试驾
              </Button>
              <div className="flex gap-3">
                <FavoriteButton
                  carId={car.id}
                  size="default"
                  showText
                  className="flex-1 !h-10 border border-[#262626] rounded-lg hover:border-[#C0A366]"
                />
                <Button
                  block
                  icon={<SwapOutlined />}
                  className="!h-10"
                  onClick={() => {
                    addCar(car.id)
                    navigate(`/compare?ids=${[...new Set([...carIds, car.id])].join(',')}`)
                  }}
                >
                  加入对比
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 详细参数 Tabs ── */}
        <div className="mt-12">
          <div className="car-detail-tabs">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
            />
          </div>
        </div>

        {/* ── 相关推荐 ── */}
        {relatedCars.length > 0 && (
          <div className="mt-16 mb-8">
            <h2 className="heading-3 mb-6">
              {car.brand?.name} 其他车型
            </h2>
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none">
              {relatedCars.map((rc) => (
                <Link
                  key={rc.id}
                  to={`/car/${rc.id}`}
                  className="shrink-0 w-56 group"
                >
                  <div className="bg-[#141414] rounded-xl overflow-hidden border border-transparent transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#262626]">
                    <div className="aspect-[4/3] bg-[#0D0D0D] overflow-hidden">
                      {rc.coverImage ? (
                        <img
                          src={rc.coverImage}
                          alt={rc.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <CarOutlined className="text-3xl text-[#333]" />
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="text-xs text-text-tertiary mb-1">{rc.brand?.name}</div>
                      <h4 className="text-text-primary text-sm font-medium truncate group-hover:text-brand transition-colors">
                        {rc.name}
                      </h4>
                      <div className="text-brand text-sm font-semibold mt-1">
                        {fmtPrice(rc.priceMin, rc.priceMax)}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 返回按钮 */}
        <div className="mt-8 mb-12">
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-brand transition-colors text-sm"
          >
            <ArrowLeftOutlined />
            返回车型列表
          </Link>
        </div>
      </div>

      {/* 预约试驾弹窗 */}
      <Modal
        title={
          <div>
            <div className="text-lg font-bold" style={{ color: '#C0A366' }}>
              预约试驾 - {car.name}
            </div>
            <div className="text-xs font-normal mt-1" style={{ color: '#8C8C8C' }}>
              {car.brand?.name} · {car.name} · {fmtPrice(car.priceMin, car.priceMax)}
            </div>
          </div>
        }
        open={testDriveOpen}
        onCancel={() => setTestDriveOpen(false)}
        footer={null}
        destroyOnClose
        width={520}
        styles={{
          header: { background: '#141414', borderBottom: '1px solid #262626' },
          body: { background: '#141414', padding: '24px' },
          content: { background: '#141414', border: '1px solid #262626' },
        }}
      >
        <Form
          form={testDriveForm}
          layout="vertical"
          className="mt-4"
          requiredMark="optional"
          style={{ color: '#F5F5F5' }}
        >
          <Form.Item
            name="dealer"
            label={<span style={{ color: '#8C8C8C' }}>经销商</span>}
            rules={[{ required: true, message: '请选择经销商' }]}
          >
            <Select
              placeholder="请选择经销商"
              options={DEALER_OPTIONS.map((d) => ({ label: d, value: d }))}
              size="large"
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="date"
              label={<span style={{ color: '#8C8C8C' }}>预约日期</span>}
              rules={[{ required: true, message: '请选择日期' }]}
            >
              <DatePicker
                placeholder="请选择日期"
                size="large"
                className="!w-full"
                disabledDate={(current) => {
                  if (!current) return false
                  const today = dayjs().startOf('day')
                  const maxDate = today.add(30, 'day')
                  return current < today || current > maxDate
                }}
                format="YYYY-MM-DD"
              />
            </Form.Item>

            <Form.Item
              name="time"
              label={<span style={{ color: '#8C8C8C' }}>预约时间</span>}
              rules={[{ required: true, message: '请选择时间' }]}
            >
              <Select
                placeholder="请选择时间"
                options={TIME_SLOTS.map((t) => ({ label: t, value: t }))}
                size="large"
              />
            </Form.Item>
          </div>

          <Form.Item
            name="contactName"
            label={<span style={{ color: '#8C8C8C' }}>联系人姓名</span>}
            rules={[
              { required: true, message: '请输入您的姓名' },
              { min: 2, max: 20, message: '姓名需要2-20个字符' },
            ]}
          >
            <Input placeholder="请输入您的姓名" size="large" />
          </Form.Item>

          <Form.Item
            name="contactPhone"
            label={<span style={{ color: '#8C8C8C' }}>联系电话</span>}
            rules={[
              { required: true, message: '请输入手机号码' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号' },
            ]}
          >
            <Input placeholder="请输入手机号码" size="large" prefix={<PhoneOutlined style={{ color: '#555' }} />} />
          </Form.Item>

          <Form.Item
            name="remark"
            label={<span style={{ color: '#8C8C8C' }}>备注</span>}
          >
            <Input.TextArea
              placeholder="如有特殊需求请备注"
              rows={3}
              maxLength={200}
              showCount
            />
          </Form.Item>

          <div className="flex gap-3 mt-6">
            <Button
              size="large"
              className="flex-1"
              onClick={() => setTestDriveOpen(false)}
              style={{ borderColor: '#333', color: '#F5F5F5', background: 'transparent' }}
            >
              取消
            </Button>
            <Button
              type="primary"
              size="large"
              className="flex-1"
              loading={testDriveLoading}
              onClick={handleTestDriveSubmit}
              style={{ background: '#C0A366', borderColor: '#C0A366', color: '#0A0A0A', fontWeight: 500 }}
            >
              提交预约
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 预约成功动画 */}
      {showSuccess && (
        <div className="test-drive-success-overlay">
          <div className="test-drive-success-content">
            <div className="test-drive-success-icon">
              <CheckCircleOutlined />
            </div>
            <div className="test-drive-success-text">预约成功</div>
          </div>
        </div>
      )}

      <style>{`
        .test-drive-success-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          pointer-events: none;
          animation: testDriveOverlayFade 1.5s ease forwards;
        }
        .test-drive-success-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          animation: testDrivePopIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .test-drive-success-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #52C41A;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 40px;
          color: #fff;
          box-shadow: 0 0 40px rgba(82, 196, 26, 0.4);
        }
        .test-drive-success-text {
          color: #F5F5F5;
          font-size: 18px;
          font-weight: 600;
        }
        @keyframes testDrivePopIn {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes testDriveOverlayFade {
          0%, 70% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}

export default CarDetail
