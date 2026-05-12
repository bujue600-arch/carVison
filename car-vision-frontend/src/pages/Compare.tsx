import { Fragment, useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Modal, Input, Spin, message } from 'antd'
import { PlusOutlined, CloseOutlined, CarOutlined, SearchOutlined, CheckOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getCars, getCompareCars } from '@/services/car'
import { useCompareStore } from '@/stores/useCompareStore'
import type { Car, CarCategory } from '@/types'
import { categoryLabels } from '@/types'

const COMPARE_COLORS = ['#C0A366', '#5B9BD5', '#6BAF6B', '#E8856A']

const CATEGORY_FILTERS: { key: CarCategory | 'ALL'; label: string }[] = [
  { key: 'ALL', label: '全部' },
  { key: 'SEDAN', label: '轿车' },
  { key: 'SUV', label: 'SUV' },
  { key: 'MPV', label: 'MPV' },
  { key: 'SPORTS', label: '跑车' },
  { key: 'NEW_ENERGY', label: '新能源' },
]

function fmtPrice(min?: number | string | null, max?: number | string | null) {
  const lo = min != null ? Number(min) : null
  const hi = max != null ? Number(max) : null
  if (lo == null && hi == null) return '暂无报价'
  if (lo != null && hi != null && lo !== hi) return `¥${lo.toFixed(2)}-${hi.toFixed(2)}万`
  return `¥${(lo ?? hi!).toFixed(2)}万起`
}

function getAvgPrice(car: Car): number {
  const lo = car.priceMin != null ? Number(car.priceMin) : 0
  const hi = car.priceMax != null ? Number(car.priceMax) : 0
  if (lo && hi) return (lo + hi) / 2
  return lo || hi || 0
}

// --- 对比维度定义 ---
interface SpecRow {
  label: string
  group: string
  getValue: (car: Car) => string
  getNumValue?: (car: Car) => number | null
  bestIs?: 'min' | 'max' // 用于高亮
}

const SPEC_ROWS: SpecRow[] = [
  { label: '品牌', group: '基本信息', getValue: (c) => c.brand?.name ?? '-' },
  { label: '车型分类', group: '基本信息', getValue: (c) => categoryLabels[c.category] ?? '-' },
  { label: '年款', group: '基本信息', getValue: (c) => c.year ? `${c.year}款` : '-' },
  { label: '价格区间', group: '基本信息', getValue: (c) => fmtPrice(c.priceMin, c.priceMax), getNumValue: (c) => getAvgPrice(c), bestIs: 'min' },
  { label: '发动机', group: '动力性能', getValue: (c) => c.engine ?? '-' },
  { label: '最大马力', group: '动力性能', getValue: (c) => c.horsepower ? `${c.horsepower} PS` : '-', getNumValue: (c) => c.horsepower ?? null, bestIs: 'max' },
  { label: '最大扭矩', group: '动力性能', getValue: (c) => c.torque ? `${c.torque} N·m` : '-', getNumValue: (c) => c.torque ?? null, bestIs: 'max' },
  { label: '0-100km/h', group: '动力性能', getValue: (c) => c.acceleration ? `${c.acceleration}s` : '-', getNumValue: (c) => c.acceleration != null ? Number(c.acceleration) : null, bestIs: 'min' },
  { label: '最高时速', group: '动力性能', getValue: (c) => c.topSpeed ? `${c.topSpeed} km/h` : '-', getNumValue: (c) => c.topSpeed ?? null, bestIs: 'max' },
  { label: '续航里程', group: '续航电池', getValue: (c) => c.rangeKm ? `${c.rangeKm} km` : '-', getNumValue: (c) => c.rangeKm ?? null, bestIs: 'max' },
  { label: '电池容量', group: '续航电池', getValue: (c) => c.batteryCapacity ? `${c.batteryCapacity} kWh` : '-' },
  { label: '车长', group: '车身尺寸', getValue: (c) => c.length ? `${c.length} mm` : '-', getNumValue: (c) => c.length ?? null, bestIs: 'max' },
  { label: '车宽', group: '车身尺寸', getValue: (c) => c.width ? `${c.width} mm` : '-', getNumValue: (c) => c.width ?? null, bestIs: 'max' },
  { label: '车高', group: '车身尺寸', getValue: (c) => c.height ? `${c.height} mm` : '-', getNumValue: (c) => c.height ?? null, bestIs: 'max' },
  { label: '轴距', group: '车身尺寸', getValue: (c) => c.wheelbase ? `${c.wheelbase} mm` : '-', getNumValue: (c) => c.wheelbase ?? null, bestIs: 'max' },
]

// 判断某行某车型是否为最优
function isBest(row: SpecRow, carIndex: number, cars: Car[]): boolean {
  if (!row.getNumValue || !row.bestIs) return false
  const values = cars.map((c) => row.getNumValue!(c))
  const current = values[carIndex]
  if (current == null) return false
  const validValues = values.filter((v): v is number => v != null)
  if (validValues.length < 2) return false
  const best = row.bestIs === 'max' ? Math.max(...validValues) : Math.min(...validValues)
  return current === best && validValues.filter((v) => v === best).length === 1
}

// --- 雷达图归一化 ---
function buildRadarOption(cars: Car[]) {
  const dims = [
    { key: 'horsepower', label: '动力性能', bestIs: 'max' as const },
    { key: 'acceleration', label: '加速性能', bestIs: 'min' as const },
    { key: 'rangeKm', label: '续航能力', bestIs: 'max' as const },
    { key: 'wheelbase', label: '空间尺寸', bestIs: 'max' as const },
    { key: 'price', label: '性价比', bestIs: 'min' as const },
  ]

  const getCarNum = (c: Car, key: string): number => {
    if (key === 'price') return getAvgPrice(c)
    if (key === 'horsepower') return c.horsepower || 0
    if (key === 'acceleration') return Number(c.acceleration) || 0
    if (key === 'rangeKm') return c.rangeKm || 0
    if (key === 'wheelbase') return c.wheelbase || 0
    return 0
  }

  const rawValues: Record<string, number[]> = {}
  for (const d of dims) {
    rawValues[d.key] = cars.map((c) => getCarNum(c, d.key))
  }

  // 归一化到 20-100
  const normalize = (vals: number[], bestIs: 'min' | 'max') => {
    const max = Math.max(...vals)
    const min = Math.min(...vals)
    if (max === min) return vals.map(() => 60)
    return vals.map((v) => {
      if (bestIs === 'min') {
        // 越小越好：min -> 100, max -> 20
        return 20 + ((max - v) / (max - min)) * 80
      }
      // 越大越好：max -> 100, min -> 20
      return 20 + ((v - min) / (max - min)) * 80
    })
  }

  const indicator = dims.map((d) => ({
    name: d.label,
    max: 100,
  }))

  const series = cars.map((car, idx) => {
    const values = dims.map((d) => {
      const normalized = normalize(rawValues[d.key], d.bestIs)
      return Math.round(normalized[idx])
    })
    return {
      name: car.name,
      value: values,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.15 },
      itemStyle: { color: COMPARE_COLORS[idx] },
    }
  })

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#1A1A1A',
      borderColor: '#333',
      textStyle: { color: '#E0E0E0', fontSize: 12 },
    },
    legend: {
      bottom: 0,
      textStyle: { color: '#8C8C8C', fontSize: 12 },
      itemWidth: 16,
      itemHeight: 10,
    },
    radar: {
      indicator,
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#8C8C8C', fontSize: 11 },
      splitLine: { lineStyle: { color: '#262626' } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: '#262626' } },
    },
    series: [
      {
        type: 'radar',
        data: series,
      },
    ],
  }
}

// ==================== 主组件 ====================
const Compare = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { carIds, setCars, removeCar } = useCompareStore()

  const [comparedCars, setComparedCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [allCars, setAllCars] = useState<Car[]>([])
  const [modalLoading, setModalLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState<number | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [modalSelected, setModalSelected] = useState<number[]>([])

  // 从 URL 或 localStorage 初始化
  useEffect(() => {
    const urlIds = searchParams.get('ids')
    if (urlIds) {
      const ids = urlIds.split(',').map(Number).filter(Boolean)
      if (ids.length > 0) {
        setCars(ids)
        return
      }
    }
    // 否则用 localStorage 中的值（zustand persist 自动处理）
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // 获取对比数据
  useEffect(() => {
    if (carIds.length === 0) {
      setComparedCars([])
      return
    }
    setLoading(true)
    getCompareCars(carIds)
      .then((data) => {
        setComparedCars(data as Car[])
        // 同步 URL
        setSearchParams({ ids: carIds.join(',') }, { replace: true })
      })
      .catch(() => message.error('获取对比数据失败'))
      .finally(() => setLoading(false))
  }, [carIds]) // eslint-disable-line react-hooks/exhaustive-deps

  // 打开 Modal 时加载车型列表
  const openModal = useCallback(() => {
    setModalSelected([...carIds])
    setModalOpen(true)
    if (allCars.length === 0) {
      setModalLoading(true)
      getCars({ pageSize: 100 })
        .then((res) => setAllCars(res.list))
        .catch(() => message.error('加载车型列表失败'))
        .finally(() => setModalLoading(false))
    }
  }, [carIds, allCars.length])

  // Modal 内品牌列表
  const brands = useMemo(() => {
    const map = new Map<number, string>()
    allCars.forEach((c) => {
      if (c.brand) map.set(c.brand.id, c.brand.name)
    })
    return Array.from(map.entries())
  }, [allCars])

  // Modal 内筛选后的车型
  const filteredCars = useMemo(() => {
    return allCars.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.brand?.name.toLowerCase().includes(search.toLowerCase())) return false
      if (brandFilter && c.brandId !== brandFilter) return false
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false
      return true
    })
  }, [allCars, search, brandFilter, categoryFilter])

  const handleModalToggle = (id: number) => {
    setModalSelected((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id)
      if (prev.length >= 4) return prev
      return [...prev, id]
    })
  }

  const handleModalConfirm = () => {
    setCars(modalSelected)
    setModalOpen(false)
  }

  const handleRemove = (id: number) => {
    removeCar(id)
  }

  // 分组后的 spec rows
  const groupedSpecs = useMemo(() => {
    const groups: { group: string; rows: SpecRow[] }[] = []
    let current = ''
    for (const row of SPEC_ROWS) {
      if (row.group !== current) {
        current = row.group
        groups.push({ group: current, rows: [] })
      }
      groups[groups.length - 1].rows.push(row)
    }
    return groups
  }, [])

  // 雷达图配置
  const radarOption = useMemo(() => {
    if (comparedCars.length < 2) return null
    return buildRadarOption(comparedCars)
  }, [comparedCars])

  // 空状态
  const isEmpty = comparedCars.length === 0
  const onlyOne = comparedCars.length === 1

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* 标题 */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">车型对比</h1>
          <p className="text-[#8C8C8C] text-base">选择2-4款车型，全方位参数对比</p>
        </div>

        {/* 车型选择槽位 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {comparedCars.map((car) => (
            <div
              key={car.id}
              className="relative bg-[#141414] rounded-xl overflow-hidden border border-[#262626] group"
            >
              <button
                onClick={() => handleRemove(car.id)}
                className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-[#8C8C8C] hover:text-white hover:bg-red-500/80 transition-all opacity-0 group-hover:opacity-100"
              >
                <CloseOutlined style={{ fontSize: 10 }} />
              </button>
              <div className="aspect-[4/3] bg-[#0D0D0D] overflow-hidden">
                {car.coverImage ? (
                  <img src={car.coverImage} alt={car.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <CarOutlined style={{ fontSize: 36, color: '#333' }} />
                  </div>
                )}
              </div>
              <div className="p-3">
                <div className="text-xs text-[#8C8C8C] mb-0.5">{car.brand?.name}</div>
                <div className="text-sm font-semibold text-white truncate">{car.name}</div>
                <div className="text-sm font-bold text-[#C0A366] mt-1">{fmtPrice(car.priceMin, car.priceMax)}</div>
              </div>
            </div>
          ))}

          {/* 空槽位 */}
          {Array.from({ length: Math.max(0, (comparedCars.length < 2 ? 2 : 4) - comparedCars.length) }).map((_, i) => (
            <button
              key={`empty-${i}`}
              onClick={openModal}
              className="aspect-[4/3] border-2 border-dashed border-[#262626] rounded-xl flex flex-col items-center justify-center gap-2 text-[#555] hover:border-[#C0A366]/40 hover:text-[#C0A366] transition-colors cursor-pointer"
            >
              <PlusOutlined style={{ fontSize: 24 }} />
              <span className="text-sm">添加车型</span>
            </button>
          ))}
        </div>

        {/* 对比内容 */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Spin size="large" />
          </div>
        ) : isEmpty ? (
          /* 空状态 */
          <div className="flex flex-col items-center justify-center py-32 text-[#555]">
            <CarOutlined style={{ fontSize: 56, marginBottom: 16 }} />
            <p className="text-lg">选择车型开始对比</p>
          </div>
        ) : onlyOne ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#8C8C8C]">
            <p className="text-base">请至少选择2款车型进行对比</p>
            <button onClick={openModal} className="mt-4 text-[#C0A366] hover:underline text-sm">
              + 添加车型
            </button>
          </div>
        ) : (
          <>
            {/* 参数对比表格 */}
            <div className="mb-12">
              <div className="overflow-x-auto rounded-xl border border-[#262626]">
                <table className="w-full min-w-[600px]">
                  {/* 表头 */}
                  <thead>
                    <tr className="bg-[#111]">
                      <th className="text-left py-4 px-5 text-[#8C8C8C] font-medium text-sm w-[140px] sticky left-0 bg-[#111] z-10">
                        参数
                      </th>
                      {comparedCars.map((car) => (
                        <th key={car.id} className="text-center py-4 px-4">
                          <Link to={`/car/${car.id}`} className="inline-flex flex-col items-center gap-2 hover:opacity-80 transition-opacity">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#0D0D0D] shrink-0">
                              {car.coverImage ? (
                                <img src={car.coverImage} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <CarOutlined style={{ fontSize: 16, color: '#555' }} />
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="text-xs text-[#8C8C8C]">{car.brand?.name}</div>
                              <div className="text-sm font-semibold text-white">{car.name}</div>
                            </div>
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {groupedSpecs.map((group) => (
                      <Fragment key={group.group}>
                        {/* 分组标题 */}
                        <tr key={`group-${group.group}`}>
                          <td
                            colSpan={comparedCars.length + 1}
                            className="py-2.5 px-5 text-xs font-semibold text-[#C0A366] bg-[#0D0D0D] uppercase tracking-wider"
                          >
                            {group.group}
                          </td>
                        </tr>
                        {group.rows.map((row) => (
                          <tr key={row.label} className="border-t border-[#1A1A1A] hover:bg-[#1A1A1A] transition-colors">
                            <td className="py-3.5 px-5 text-sm text-[#8C8C8C] sticky left-0 bg-[#0A0A0A] z-10">
                              {row.label}
                            </td>
                            {comparedCars.map((car, idx) => (
                              <td
                                key={car.id}
                                className={`py-3.5 px-4 text-center text-sm ${
                                  isBest(row, idx, comparedCars)
                                    ? 'text-[#C0A366] font-semibold'
                                    : 'text-[#E0E0E0]'
                                }`}
                              >
                                {row.getValue(car)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 雷达图 */}
            {radarOption && (
              <div className="mb-12">
                <h2 className="text-xl font-bold text-white mb-6">综合性能对比</h2>
                <div className="bg-[#111] rounded-xl border border-[#262626] p-6">
                  <ReactECharts
                    option={radarOption}
                    style={{ height: 400, width: '100%' }}
                    opts={{ renderer: 'canvas' }}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 车型选择 Modal */}
      <Modal
        open={modalOpen}
        title={null}
        footer={null}
        onCancel={() => setModalOpen(false)}
        width={800}
        styles={{ body: { padding: 0 } }}
        className="compare-modal"
      >
        <div className="bg-[#141414] rounded-lg overflow-hidden">
          {/* Modal 顶部 */}
          <div className="p-5 border-b border-[#262626]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">选择对比车型</h3>
              <span className="text-sm text-[#8C8C8C]">已选 {modalSelected.length}/4 款</span>
            </div>
            <Input
              prefix={<SearchOutlined style={{ color: '#555' }} />}
              placeholder="搜索车型名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!bg-[#1A1A1A] !border-[#262626] !text-white"
              allowClear
            />
            {/* 品牌筛选 */}
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              <button
                onClick={() => setBrandFilter(null)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs transition-colors ${
                  brandFilter === null
                    ? 'bg-[#C0A366] text-[#0A0A0A] font-medium'
                    : 'bg-[#1A1A1A] text-[#8C8C8C] hover:text-white'
                }`}
              >
                全部品牌
              </button>
              {brands.map(([id, name]) => (
                <button
                  key={id}
                  onClick={() => setBrandFilter(id === brandFilter ? null : id)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs transition-colors ${
                    brandFilter === id
                      ? 'bg-[#C0A366] text-[#0A0A0A] font-medium'
                      : 'bg-[#1A1A1A] text-[#8C8C8C] hover:text-white'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            {/* 分类筛选 */}
            <div className="flex gap-2 mt-2">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setCategoryFilter(cat.key)}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${
                    categoryFilter === cat.key
                      ? 'bg-[#C0A366]/20 text-[#C0A366] border border-[#C0A366]/40'
                      : 'bg-[#1A1A1A] text-[#8C8C8C] hover:text-white border border-transparent'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 车型列表 */}
          <div className="p-5 max-h-[400px] overflow-y-auto">
            {modalLoading ? (
              <div className="flex justify-center py-16"><Spin /></div>
            ) : filteredCars.length === 0 ? (
              <div className="text-center py-16 text-[#555]">暂无匹配车型</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredCars.map((car) => {
                  const selected = modalSelected.includes(car.id)
                  const disabled = !selected && modalSelected.length >= 4
                  return (
                    <button
                      key={car.id}
                      disabled={disabled}
                      onClick={() => handleModalToggle(car.id)}
                      className={`relative text-left rounded-lg overflow-hidden border-2 transition-all ${
                        selected
                          ? 'border-[#C0A366] bg-[#C0A366]/5'
                          : disabled
                            ? 'border-[#1A1A1A] opacity-40 cursor-not-allowed'
                            : 'border-[#262626] hover:border-[#444] cursor-pointer'
                      }`}
                    >
                      {selected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#C0A366] flex items-center justify-center z-10">
                          <CheckOutlined style={{ fontSize: 10, color: '#0A0A0A' }} />
                        </div>
                      )}
                      <div className="aspect-[4/3] bg-[#0D0D0D]">
                        {car.coverImage ? (
                          <img src={car.coverImage} alt={car.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <CarOutlined style={{ fontSize: 28, color: '#333' }} />
                          </div>
                        )}
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs text-[#8C8C8C]">{car.brand?.name}</div>
                        <div className="text-sm font-medium text-white truncate">{car.name}</div>
                        <div className="text-xs text-[#C0A366] mt-0.5">{fmtPrice(car.priceMin, car.priceMax)}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Modal 底部 */}
          <div className="p-5 border-t border-[#262626] flex items-center justify-between">
            <span className="text-sm text-[#8C8C8C]">已选 {modalSelected.length}/4 款</span>
            <div className="flex gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-5 py-2 rounded-lg text-sm text-[#8C8C8C] hover:text-white transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleModalConfirm}
                disabled={modalSelected.length < 2}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                  modalSelected.length >= 2
                    ? 'bg-[#C0A366] text-[#0A0A0A] hover:bg-[#D4B87A]'
                    : 'bg-[#262626] text-[#555] cursor-not-allowed'
                }`}
              >
                确认对比
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Compare
