import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import { Spin, message } from 'antd'
import {
  UserOutlined,
  CarOutlined,
  CalendarOutlined,
  EyeOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  RightOutlined,
} from '@ant-design/icons'
import {
  getStatsOverview,
  getStatsTrend,
  getHotCars,
  getCategoryDistribution,
  type StatsOverview,
  type StatsTrend,
  type HotCar,
  type CategoryDistribution,
} from '@/services/stats'
import { getTestDrives } from '@/services/car'
import type { TestDrive } from '@/types'
import {
  darkThemeColors,
  chartGridConfig,
  chartTextStyle,
  chartTooltipConfig,
  pieColors,
} from '@/utils/chartConfig'

const statusLabels: Record<string, { text: string; color: string; bg: string }> = {
  PENDING: { text: '待确认', color: '#FA8C16', bg: 'rgba(250,140,22,0.12)' },
  CONFIRMED: { text: '已确认', color: '#4A90D9', bg: 'rgba(74,144,217,0.12)' },
  COMPLETED: { text: '已完成', color: '#52C41A', bg: 'rgba(82,196,26,0.12)' },
  CANCELLED: { text: '已取消', color: '#8C8C8C', bg: 'rgba(140,140,140,0.12)' },
}

const StatCard = ({
  title,
  value,
  icon,
  color,
  trend,
}: {
  title: string
  value: number
  icon: React.ReactNode
  color: string
  trend: number | null
}) => (
  <div
    style={{
      background: '#141414',
      border: '1px solid #262626',
      borderRadius: 12,
      padding: '20px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        background: color,
        borderRadius: '12px 0 0 12px',
      }}
    />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ color: '#8C8C8C', fontSize: 13, marginBottom: 8 }}>{title}</div>
        <div style={{ color: '#F5F5F5', fontSize: 32, fontWeight: 700 }}>
          {value.toLocaleString()}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 12,
            color:
              trend === null
                ? '#595959'
                : trend > 0
                  ? '#52C41A'
                  : trend < 0
                    ? '#FF4D4F'
                    : '#595959',
          }}
        >
          {trend === null ? (
            '暂无对比'
          ) : (
            <>
              {trend > 0 ? <ArrowUpOutlined /> : trend < 0 ? <ArrowDownOutlined /> : null}
              {' '}{Math.abs(trend)}% 较上月
            </>
          )}
        </div>
      </div>
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          background: `${color}1A`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          color,
        }}
      >
        {icon}
      </div>
    </div>
  </div>
)

const Dashboard = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState<StatsOverview | null>(null)
  const [trend, setTrend] = useState<StatsTrend | null>(null)
  const [hotCars, setHotCars] = useState<HotCar[]>([])
  const [categories, setCategories] = useState<CategoryDistribution | null>(null)
  const [recentDrives, setRecentDrives] = useState<TestDrive[]>([])
  const [trendDays, setTrendDays] = useState<7 | 30>(30)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [ov, tr, hc, cat, drives] = await Promise.all([
        getStatsOverview(),
        getStatsTrend(30),
        getHotCars(),
        getCategoryDistribution(),
        getTestDrives(),
      ])
      setOverview(ov)
      setTrend(tr)
      setHotCars(hc.cars)
      setCategories(cat)
      setRecentDrives(drives.slice(0, 5))
    } catch {
      message.error('加载统计数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const getTrendOption = () => {
    if (!trend) return {}
    const sliceStart = trendDays === 7 ? trend.dates.length - 7 : 0
    const dates = trend.dates.slice(sliceStart)
    return {
      tooltip: {
        ...chartTooltipConfig,
        trigger: 'axis' as const,
      },
      legend: {
        bottom: 0,
        textStyle: { color: '#8C8C8C', fontSize: 12 },
        itemWidth: 16,
        itemHeight: 3,
      },
      grid: chartGridConfig,
      xAxis: {
        type: 'category' as const,
        data: dates,
        axisLine: { lineStyle: { color: '#262626' } },
        axisLabel: { ...chartTextStyle },
      },
      yAxis: {
        type: 'value' as const,
        splitLine: { lineStyle: { color: '#262626' } },
        axisLabel: { ...chartTextStyle },
      },
      series: [
        {
          name: '试驾预约',
          type: 'line' as const,
          smooth: true,
          data: trend.testDrives.slice(sliceStart),
          lineStyle: { color: darkThemeColors.brand, width: 2 },
          itemStyle: { color: darkThemeColors.brand },
          areaStyle: {
            color: {
              type: 'linear' as const,
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(192,163,102,0.25)' },
                { offset: 1, color: 'rgba(192,163,102,0)' },
              ],
            },
          },
        },
        {
          name: '新增用户',
          type: 'line' as const,
          smooth: true,
          data: trend.newUsers.slice(sliceStart),
          lineStyle: { color: darkThemeColors.blue, width: 2 },
          itemStyle: { color: darkThemeColors.blue },
          areaStyle: {
            color: {
              type: 'linear' as const,
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(74,144,217,0.25)' },
                { offset: 1, color: 'rgba(74,144,217,0)' },
              ],
            },
          },
        },
        {
          name: '浏览量',
          type: 'line' as const,
          smooth: true,
          data: trend.views.slice(sliceStart),
          lineStyle: { color: darkThemeColors.green, width: 2 },
          itemStyle: { color: darkThemeColors.green },
          areaStyle: {
            color: {
              type: 'linear' as const,
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(82,196,26,0.25)' },
                { offset: 1, color: 'rgba(82,196,26,0)' },
              ],
            },
          },
        },
      ],
    }
  }

  const getPieOption = () => {
    if (!categories) return {}
    const total = categories.categories.reduce((s, c) => s + c.count, 0)
    return {
      tooltip: {
        ...chartTooltipConfig,
        trigger: 'item' as const,
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        bottom: 0,
        textStyle: { color: '#8C8C8C', fontSize: 12 },
        itemWidth: 12,
        itemHeight: 12,
      },
      series: [
        {
          type: 'pie' as const,
          radius: ['45%', '70%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#141414', borderWidth: 2 },
          label: {
            color: '#8C8C8C',
            fontSize: 12,
            formatter: '{b}\n{d}%',
          },
          emphasis: {
            label: { show: true, fontSize: 14, fontWeight: 'bold' as const },
          },
          data: categories.categories.map((c, i) => ({
            value: c.count,
            name: c.name,
            itemStyle: { color: pieColors[i % pieColors.length] },
          })),
        },
      ],
      graphic: [
        {
          type: 'text' as const,
          left: 'center',
          top: '38%',
          style: {
            text: String(total),
            fill: '#F5F5F5',
            fontSize: 24,
            fontWeight: 'bold' as const,
            textAlign: 'center' as const,
          },
        },
        {
          type: 'text' as const,
          left: 'center',
          top: '48%',
          style: {
            text: '车型总数',
            fill: '#595959',
            fontSize: 12,
            textAlign: 'center' as const,
          },
        },
      ],
    }
  }

  const cardConfigs = [
    {
      title: '总用户',
      value: overview?.totalUsers ?? 0,
      icon: <UserOutlined />,
      color: '#4A90D9',
      trend: overview?.trends?.users ?? null,
    },
    {
      title: '总车型',
      value: overview?.totalCars ?? 0,
      icon: <CarOutlined />,
      color: '#52C41A',
      trend: null,
    },
    {
      title: '本月预约',
      value: overview?.monthTestDrives ?? 0,
      icon: <CalendarOutlined />,
      color: '#C0A366',
      trend: overview?.trends?.testDrives ?? null,
    },
    {
      title: '本月访问',
      value: overview?.monthViews ?? 0,
      icon: <EyeOutlined />,
      color: '#722ED1',
      trend: overview?.trends?.views ?? null,
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      {/* 顶部统计卡片 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
          marginBottom: 24,
        }}
      >
        {cardConfigs.map((c) => (
          <StatCard key={c.title} {...c} />
        ))}
      </div>

      {/* 中间区域：趋势图 + 分类饼图 */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, marginBottom: 24 }}>
        {/* 趋势折线图 */}
        <div
          style={{
            background: '#141414',
            border: '1px solid #262626',
            borderRadius: 12,
            padding: '20px 24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <span style={{ color: '#F5F5F5', fontSize: 15, fontWeight: 600 }}>近30天趋势</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {([7, 30] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setTrendDays(d)}
                  style={{
                    padding: '4px 12px',
                    borderRadius: 6,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 12,
                    background: trendDays === d ? darkThemeColors.brand : 'transparent',
                    color: trendDays === d ? '#141414' : '#8C8C8C',
                  }}
                >
                  {d}天
                </button>
              ))}
            </div>
          </div>
          <ReactECharts option={getTrendOption()} style={{ height: 320 }} />
        </div>

        {/* 分类分布饼图 */}
        <div
          style={{
            background: '#141414',
            border: '1px solid #262626',
            borderRadius: 12,
            padding: '20px 24px',
          }}
        >
          <div style={{ color: '#F5F5F5', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
            车型分类分布
          </div>
          <ReactECharts option={getPieOption()} style={{ height: 320 }} />
        </div>
      </div>

      {/* 底部区域：热门车型 + 最近试驾 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* 热门车型 TOP10 */}
        <div
          style={{
            background: '#141414',
            border: '1px solid #262626',
            borderRadius: 12,
            padding: '20px 24px',
          }}
        >
          <div style={{ color: '#F5F5F5', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
            热门车型 TOP10
          </div>
          <div>
            {hotCars.map((car, i) => (
              <div
                key={car.id}
                onClick={() => navigate(`/car/${car.id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 8px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#1A1A1A')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span
                  style={{
                    width: 24,
                    textAlign: 'center',
                    fontSize: 14,
                    fontWeight: i < 3 ? 700 : 400,
                    color: i < 3 ? darkThemeColors.brand : '#595959',
                  }}
                >
                  {i + 1}
                </span>
                <img
                  src={car.coverImage || ''}
                  alt={car.name}
                  style={{
                    width: 48,
                    height: 36,
                    objectFit: 'cover',
                    borderRadius: 6,
                    background: '#262626',
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      color: '#F5F5F5',
                      fontSize: 13,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {car.brand} {car.name}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20, fontSize: 12, color: '#8C8C8C' }}>
                  <span>
                    <EyeOutlined style={{ marginRight: 4 }} />
                    {car.viewCount}
                  </span>
                  <span>收藏 {car.favoriteCount}</span>
                </div>
              </div>
            ))}
            {hotCars.length === 0 && (
              <div style={{ textAlign: 'center', color: '#595959', padding: 40 }}>暂无数据</div>
            )}
          </div>
        </div>

        {/* 最近试驾预约 */}
        <div
          style={{
            background: '#141414',
            border: '1px solid #262626',
            borderRadius: 12,
            padding: '20px 24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <span style={{ color: '#F5F5F5', fontSize: 15, fontWeight: 600 }}>最近试驾预约</span>
            <span
              onClick={() => navigate('/admin/orders')}
              style={{ color: '#8C8C8C', fontSize: 12, cursor: 'pointer' }}
            >
              查看全部 <RightOutlined />
            </span>
          </div>
          <div>
            {recentDrives.map((drive) => {
              const st = statusLabels[drive.status]
              return (
                <div
                  key={drive.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 8px',
                    borderBottom: '1px solid #1A1A1A',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <span style={{ color: '#F5F5F5', fontSize: 13 }}>
                      {drive.user?.username ?? '未知用户'}
                    </span>
                    <span style={{ color: '#595959', margin: '0 8px' }}>·</span>
                    <span style={{ color: '#8C8C8C', fontSize: 13 }}>
                      {drive.car?.name ?? '未知车型'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: '#595959', fontSize: 12 }}>
                      {drive.appointmentDate}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        padding: '2px 8px',
                        borderRadius: 4,
                        color: st?.color,
                        background: st?.bg,
                      }}
                    >
                      {st?.text ?? drive.status}
                    </span>
                  </div>
                </div>
              )
            })}
            {recentDrives.length === 0 && (
              <div style={{ textAlign: 'center', color: '#595959', padding: 40 }}>暂无试驾预约</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
