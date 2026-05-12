import { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Input, Pagination, Empty, Spin, Select } from 'antd'
import { SearchOutlined, CarOutlined } from '@ant-design/icons'
import { getCarList, getBrands } from '@/services/car'
import FavoriteButton from '@/components/common/FavoriteButton'
import type { Car, Brand, CarCategory } from '@/types'

const CATEGORIES: { key: CarCategory | 'ALL'; label: string }[] = [
  { key: 'ALL', label: '全部' },
  { key: 'SEDAN', label: '轿车' },
  { key: 'SUV', label: 'SUV' },
  { key: 'MPV', label: 'MPV' },
  { key: 'SPORTS', label: '跑车' },
  { key: 'NEW_ENERGY', label: '新能源' },
]

const PRICE_RANGES = [
  { label: '15万以下', min: 0, max: 15 },
  { label: '15-25万', min: 15, max: 25 },
  { label: '25-40万', min: 25, max: 40 },
  { label: '40万以上', min: 40, max: Infinity },
]

const PAGE_SIZE = 12

function formatPrice(min?: number | string | null, max?: number | string | null) {
  const lo = min != null ? Number(min) : null
  const hi = max != null ? Number(max) : null
  if (lo == null && hi == null) return '暂无报价'
  if (lo != null && hi != null && lo !== hi) {
    return `¥${lo.toFixed(2)}-${hi.toFixed(2)}万`
  }
  const v = lo ?? hi!
  return `¥${v.toFixed(2)}万起`
}

function getCategoryLabel(cat: CarCategory) {
  const found = CATEGORIES.find((c) => c.key === cat)
  return found?.label ?? cat
}

const CarList = () => {
  const [searchParams] = useSearchParams()
  const [cars, setCars] = useState<Car[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const brandScrollRef = useRef<HTMLDivElement>(null)

  // 筛选状态
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [selectedBrand, setSelectedBrand] = useState<number | null>(
    searchParams.get('brandId') ? Number(searchParams.get('brandId')) : null
  )
  const [selectedCategory, setSelectedCategory] = useState<CarCategory | 'ALL'>('ALL')
  const [priceRange, setPriceRange] = useState<{ min: number; max: number } | null>(null)
  const [priceMin, setPriceMin] = useState<string>('')
  const [priceMax, setPriceMax] = useState<string>('')
  const [sort, setSort] = useState<string>('newest')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    async function load() {
      try {
        const [carData, brandData] = await Promise.all([getCarList(), getBrands()])
        setCars(carData.list)
        setBrands(brandData)
      } catch {
        // 静默处理
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // 筛选 + 排序
  const filteredCars = useMemo(() => {
    let list = [...cars]

    // 关键字搜索
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase()
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(kw) ||
          c.brand?.name?.toLowerCase().includes(kw)
      )
    }

    // 品牌筛选
    if (selectedBrand != null) {
      list = list.filter((c) => c.brandId === selectedBrand)
    }

    // 分类筛选
    if (selectedCategory !== 'ALL') {
      list = list.filter((c) => c.category === selectedCategory)
    }

    // 价格筛选
    if (priceRange) {
      list = list.filter((c) => {
        const lo = c.priceMin != null ? Number(c.priceMin) : 0
        const hi = c.priceMax != null ? Number(c.priceMax) : lo
        return hi >= priceRange.min && lo <= priceRange.max
      })
    }
    if (priceMin || priceMax) {
      const lo = priceMin ? parseFloat(priceMin) : 0
      const hi = priceMax ? parseFloat(priceMax) : Infinity
      list = list.filter((c) => {
        const cMin = c.priceMin != null ? Number(c.priceMin) : 0
        const cMax = c.priceMax != null ? Number(c.priceMax) : cMin
        return cMax >= lo && cMin <= hi
      })
    }

    // 排序
    if (sort === 'price_asc') {
      list.sort((a, b) => Number(a.priceMin ?? 0) - Number(b.priceMin ?? 0))
    } else if (sort === 'price_desc') {
      list.sort((a, b) => Number(b.priceMin ?? 0) - Number(a.priceMin ?? 0))
    } else {
      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }

    return list
  }, [cars, keyword, selectedBrand, selectedCategory, priceRange, priceMin, priceMax, sort])

  // 分页数据
  const pagedCars = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredCars.slice(start, start + PAGE_SIZE)
  }, [filteredCars, currentPage])

  // 筛选变化时重置到第一页
  useEffect(() => {
    setCurrentPage(1)
  }, [keyword, selectedBrand, selectedCategory, priceRange, priceMin, priceMax, sort])

  const handlePricePreset = (min: number, max: number) => {
    // 如果点击已选中的则取消
    if (priceRange && priceRange.min === min && priceRange.max === max) {
      setPriceRange(null)
    } else {
      setPriceRange({ min, max })
      setPriceMin('')
      setPriceMax('')
    }
  }

  const handleCustomPrice = () => {
    setPriceRange(null)
    // 自定义输入由 priceMin/priceMax 状态驱动，已在 filteredCars 中处理
  }

  return (
    <div className="min-h-screen py-8 animate-fade-in">
      <div className="container-main">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="heading-2 mb-2">全部车型</h1>
          <p className="text-body">浏览所有在售车型，找到您的心仪座驾</p>
        </div>

        {/* ── 筛选区 ── */}
        <div className="mb-6 space-y-5">
          {/* 品牌筛选 */}
          <div className="flex items-center gap-3">
            <span className="text-text-secondary text-sm shrink-0">品牌</span>
            <div
              ref={brandScrollRef}
              className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1"
              style={{ scrollbarWidth: 'none' }}
            >
              <button
                onClick={() => setSelectedBrand(null)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm transition-all duration-200 border ${
                  selectedBrand === null
                    ? 'border-brand bg-brand/10 text-brand'
                    : 'border-[#262626] text-text-secondary hover:border-[#333] hover:text-text-primary'
                }`}
              >
                全部
              </button>
              {brands.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBrand(selectedBrand === b.id ? null : b.id)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-sm transition-all duration-200 border ${
                    selectedBrand === b.id
                      ? 'border-brand bg-brand/10 text-brand'
                      : 'border-[#262626] text-text-secondary hover:border-[#333] hover:text-text-primary'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          {/* 分类 + 搜索 */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-text-secondary text-sm shrink-0">分类</span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-4 py-1.5 rounded text-sm transition-all duration-200 ${
                    selectedCategory === cat.key
                      ? 'bg-brand text-[#0A0A0A] font-medium'
                      : 'bg-[#1A1A1A] text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <Input
              placeholder="搜索车型名称..."
              prefix={<SearchOutlined className="text-text-tertiary" />}
              className="max-w-xs"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              allowClear
            />
          </div>

          {/* 价格筛选 */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-text-secondary text-sm shrink-0">价格</span>
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.label}
                  onClick={() => handlePricePreset(r.min, r.max)}
                  className={`px-3 py-1 rounded text-sm transition-all duration-200 border ${
                    priceRange?.min === r.min && priceRange?.max === r.max
                      ? 'border-brand bg-brand/10 text-brand'
                      : 'border-[#262626] text-text-secondary hover:border-[#333] hover:text-text-primary'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder="最低价"
                suffix="万"
                className="w-28"
                value={priceMin}
                onChange={(e) => {
                  setPriceMin(e.target.value)
                  handleCustomPrice()
                }}
                allowClear
              />
              <span className="text-text-tertiary">-</span>
              <Input
                placeholder="最高价"
                suffix="万"
                className="w-28"
                value={priceMax}
                onChange={(e) => {
                  setPriceMax(e.target.value)
                  handleCustomPrice()
                }}
                allowClear
              />
            </div>
          </div>
        </div>

        {/* ── 排序栏 ── */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-text-secondary text-sm">
            共 <span className="text-text-primary font-medium">{filteredCars.length}</span> 款车型
          </span>
          <Select
            value={sort}
            onChange={setSort}
            className="w-40"
            options={[
              { value: 'newest', label: '默认排序' },
              { value: 'price_asc', label: '价格从低到高' },
              { value: 'price_desc', label: '价格从高到低' },
            ]}
            size="small"
          />
        </div>

        {/* ── 车型列表 ── */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Spin size="large" />
          </div>
        ) : pagedCars.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {pagedCars.map((car) => (
                <Link key={car.id} to={`/car/${car.id}`} className="group block">
                  <div className="car-card bg-[#141414] rounded-xl overflow-hidden border border-transparent transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#262626]">
                    {/* 图片区域 */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0D0D0D]">
                      {car.coverImage ? (
                        <img
                          src={car.coverImage}
                          alt={car.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <CarOutlined className="text-4xl text-[#333]" />
                        </div>
                      )}
                      {/* 分类标签 */}
                      <span className="absolute top-3 left-3 px-2 py-0.5 text-xs bg-black/60 text-text-secondary rounded backdrop-blur-sm">
                        {getCategoryLabel(car.category)}
                      </span>
                    </div>
                    {/* 信息区域 */}
                    <div className="p-4">
                      <div className="text-xs text-text-tertiary mb-1">
                        {car.brand?.name}
                      </div>
                      <h3 className="text-text-primary font-medium text-sm mb-2 truncate group-hover:text-brand transition-colors duration-200">
                        {car.name}
                      </h3>
                      <div className="text-brand font-semibold text-sm mb-3">
                        {formatPrice(car.priceMin, car.priceMax)}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-text-tertiary">
                        {car.horsepower && <span>{car.horsepower}Ps</span>}
                        {car.horsepower && car.rangeKm && (
                          <span className="text-[#333]">·</span>
                        )}
                        {car.rangeKm && <span>{car.rangeKm}km</span>}
                        {(car.horsepower || car.rangeKm) && car.acceleration && (
                          <span className="text-[#333]">·</span>
                        )}
                        {car.acceleration && <span>{car.acceleration}s</span>}
                      </div>
                    </div>
                    {/* 收藏按钮 */}
                    <div className="px-4 pb-4 flex justify-end">
                      <FavoriteButton carId={car.id} size="small" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* 分页 */}
            {filteredCars.length > PAGE_SIZE && (
              <div className="flex justify-center mt-10">
                <Pagination
                  current={currentPage}
                  total={filteredCars.length}
                  pageSize={PAGE_SIZE}
                  onChange={setCurrentPage}
                  showSizeChanger={false}
                />
              </div>
            )}
          </>
        ) : (
          <div className="py-32">
            <Empty
              description={
                <span className="text-text-secondary">
                  没有找到符合条件的车型，试试调整筛选条件？
                </span>
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default CarList
