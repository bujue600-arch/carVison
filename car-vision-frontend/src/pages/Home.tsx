import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CarOutlined,
  EyeOutlined,
  SwapOutlined,
  CalendarOutlined,
  RightOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons'
import { getFeaturedCars, getBrands, getPublicStats } from '@/services/car'
import type { Car, Brand } from '@/types'

function formatPrice(min?: number | string | null, max?: number | string | null) {
  const lo = min != null ? Number(min) : null
  const hi = max != null ? Number(max) : null
  if (lo == null && hi == null) return '暂无报价'
  if (lo != null && hi != null && lo !== hi) {
    return `¥${lo.toFixed(2)}-${hi.toFixed(2)}万`
  }
  return `¥${(lo ?? hi!).toFixed(2)}万起`
}

function formatCount(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

// 特色功能
const features = [
  {
    icon: <EyeOutlined className="text-3xl" />,
    title: '3D 全景看车',
    description: '360° 无死角查看车辆外观内饰，如同亲临现场',
  },
  {
    icon: <SwapOutlined className="text-3xl" />,
    title: '智能车型对比',
    description: '多维度参数对比，帮助您快速找到最适合的座驾',
  },
  {
    icon: <CalendarOutlined className="text-3xl" />,
    title: '在线预约试驾',
    description: '一键预约附近经销商，专属顾问为您服务',
  },
  {
    icon: <ThunderboltOutlined className="text-3xl" />,
    title: '实时行情分析',
    description: '追踪价格走势，把握最佳购车时机',
  },
]

const Home = () => {
  const [hotCars, setHotCars] = useState<Car[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [stats, setStats] = useState({ totalCars: 0, totalBrands: 0, totalUsers: 0 })

  useEffect(() => {
    getFeaturedCars().then(setHotCars).catch(() => {})
    getBrands().then(setBrands).catch(() => {})
    getPublicStats().then(setStats).catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero 区域 */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* 背景渐变 */}
        <div className="absolute inset-0 bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(192,163,102,0.08)_0%,_transparent_70%)]" />
        </div>

        {/* 装饰性网格 */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `linear-gradient(rgba(192,163,102,0.3) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(192,163,102,0.3) 1px, transparent 1px)`,
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative z-10 text-center px-4">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-brand/10 border border-brand/20 rounded-full mb-8">
            <span className="w-2 h-2 bg-brand rounded-full animate-pulse" />
            <span className="text-sm text-brand">全新升级 · 3D 沉浸体验</span>
          </div>

          <h1 className="heading-1 mb-6">
            重新定义
            <br />
            <span className="text-brand">在线看车</span>体验
          </h1>

          <p className="text-body text-lg md:text-xl max-w-2xl mx-auto mb-10">
            通过先进的 3D 可视化技术，让您足不出户即可全方位感受每一款心仪座驾的细节与魅力
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link to="/cars" className="btn-brand text-base px-8 py-3 flex items-center space-x-2">
              <span>探索车型</span>
              <RightOutlined className="text-sm" />
            </Link>
            <Link to="/compare" className="btn-ghost text-base px-8 py-3">
              车型对比
            </Link>
          </div>

          {/* 统计数据 */}
          <div className="mt-16 flex items-center justify-center space-x-12 md:space-x-20">
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-text-primary">{formatCount(stats.totalCars)}+</div>
              <div className="text-xs text-text-tertiary mt-1">在售车型</div>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-text-primary">{formatCount(stats.totalBrands)}+</div>
              <div className="text-xs text-text-tertiary mt-1">合作品牌</div>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-text-primary">{formatCount(stats.totalUsers)}+</div>
              <div className="text-xs text-text-tertiary mt-1">活跃用户</div>
            </div>
          </div>
        </div>
      </section>

      {/* 热门车型推荐 */}
      <section className="py-20 md:py-28">
        <div className="container-main">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="heading-2 mb-2">热门车型</h2>
              <p className="text-body">最受用户关注的车型推荐</p>
            </div>
            <Link
              to="/cars"
              className="hidden md:flex items-center space-x-1 text-sm text-brand hover:text-brand-hover transition-colors"
            >
              <span>查看全部</span>
              <RightOutlined className="text-xs" />
            </Link>
          </div>

          {/* 横向滚动卡片 */}
          <div className="flex space-x-5 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
            {hotCars.map((car) => (
              <Link
                key={car.id}
                to={`/car/${car.id}`}
                className="flex-shrink-0 w-72 group"
              >
                <div className="card-dark overflow-hidden">
                  <div className="h-44 bg-gradient-to-br from-bg-tertiary to-bg-secondary rounded-card mb-4 overflow-hidden">
                    {car.coverImage ? (
                      <img src={car.coverImage} alt={car.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <CarOutlined className="text-4xl text-text-tertiary" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-tertiary">{car.brand?.name}</span>
                      <span className="text-xs px-2 py-0.5 bg-brand/10 text-brand rounded">
                        {car.category}
                      </span>
                    </div>
                    <h3 className="font-medium text-text-primary group-hover:text-brand transition-colors">
                      {car.name}
                    </h3>
                    <p className="text-brand font-semibold">
                      {formatPrice(car.priceMin, car.priceMax)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <Link
            to="/cars"
            className="md:hidden flex items-center justify-center space-x-1 text-sm text-brand mt-6"
          >
            <span>查看全部车型</span>
            <RightOutlined className="text-xs" />
          </Link>
        </div>
      </section>

      {/* 品牌展示 */}
      <section className="py-16 md:py-20 bg-bg-secondary">
        <div className="container-main">
          <h2 className="heading-2 text-center mb-12">合作品牌</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-6">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/cars?brandId=${brand.id}`}
                className="flex items-center justify-center h-16 bg-bg-tertiary border border-border rounded-widget hover:border-brand/30 hover:bg-brand/5 transition-all group"
              >
                <span className="text-sm text-text-secondary group-hover:text-brand transition-colors">
                  {brand.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 特色功能 */}
      <section className="py-20 md:py-28">
        <div className="container-main">
          <div className="text-center mb-16">
            <h2 className="heading-2 mb-4">为什么选择车视界</h2>
            <p className="text-body max-w-xl mx-auto">
              我们致力于打造最专业、最便捷的在线汽车展示平台
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-dark text-center group hover:border-brand/30"
              >
                <div className="w-16 h-16 mx-auto mb-5 bg-brand/10 rounded-full flex items-center justify-center text-brand group-hover:bg-brand/20 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="heading-3 mb-3">{feature.title}</h3>
                <p className="text-body text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA 区域 */}
      <section className="py-20 md:py-28 bg-bg-secondary">
        <div className="container-main text-center">
          <div className="max-w-2xl mx-auto">
            <SafetyCertificateOutlined className="text-5xl text-brand mb-6" />
            <h2 className="heading-2 mb-4">开始您的看车之旅</h2>
            <p className="text-body mb-8">
              注册即享专属优惠，收藏心仪车型，预约线下试驾
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/register" className="btn-brand text-base px-8 py-3">
                免费注册
              </Link>
              <Link to="/cars" className="btn-ghost text-base px-8 py-3">
                浏览车型
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
