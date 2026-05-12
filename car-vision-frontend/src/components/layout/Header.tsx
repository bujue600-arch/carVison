import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Input, Dropdown, Avatar, Badge, type MenuProps } from 'antd'
import {
  SearchOutlined,
  UserOutlined,
  MenuOutlined,
  CloseOutlined,
  HeartOutlined,
  HistoryOutlined,
  CarOutlined,
  LogoutOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '@/stores/useAuthStore'

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 关闭移动菜单
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location])

  // 导航链接
  const navLinks = [
    { path: '/', label: '首页' },
    { path: '/cars', label: '车型' },
    { path: '/compare', label: '对比' },
  ]

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'center',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/user'),
    },
    {
      key: 'favorites',
      icon: <HeartOutlined />,
      label: '我的收藏',
      onClick: () => navigate('/user/favorites'),
    },
    {
      key: 'history',
      icon: <HistoryOutlined />,
      label: '浏览历史',
      onClick: () => navigate('/user/history'),
    },
    {
      key: 'drives',
      icon: <CarOutlined />,
      label: '我的试驾',
      onClick: () => navigate('/user/drives'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        logout()
        navigate('/')
      },
    },
  ]

  // 管理员菜单
  const adminMenuItems: MenuProps['items'] = user?.role === 'ADMIN' ? [
    {
      key: 'admin',
      icon: <SettingOutlined />,
      label: '管理后台',
      onClick: () => navigate('/admin'),
    },
    {
      type: 'divider' as const,
    },
  ] : []

  const allMenuItems: MenuProps['items'] = [...(adminMenuItems || []), ...(userMenuItems || [])]

  // 处理搜索
  const handleSearch = (value: string) => {
    if (value.trim()) {
      navigate(`/cars?keyword=${encodeURIComponent(value.trim())}`)
      setIsSearchOpen(false)
      setSearchValue('')
    }
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-bg-primary/90 backdrop-blur-header border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <div className="container-main">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 shrink-0">
            <span className="text-2xl font-bold text-brand">车视界</span>
            <span className="hidden sm:block text-xs text-text-tertiary mt-1">
              CAR VISION
            </span>
          </Link>

          {/* 桌面端导航 */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative text-sm font-medium transition-colors duration-200 py-2 ${
                  location.pathname === link.path
                    ? 'text-brand'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
                {location.pathname === link.path && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* 右侧操作区 */}
          <div className="flex items-center space-x-4">
            {/* 搜索按钮 */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <SearchOutlined className="text-lg" />
            </button>

            {/* 用户头像/登录按钮 */}
            {isAuthenticated && user ? (
              <Dropdown
                menu={{ items: allMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <div className="flex items-center space-x-2 cursor-pointer">
                  <Badge dot offset={[-2, 2]}>
                    <Avatar
                      size={32}
                      src={user.avatar || undefined}
                      className="bg-brand/20 border border-brand/30"
                      style={{ backgroundColor: !user.avatar ? '#C0A366' : undefined, color: !user.avatar ? '#0a0a0a' : undefined }}
                    >
                      {!user.avatar && user.username?.[0]?.toUpperCase()}
                    </Avatar>
                  </Badge>
                  <span className="hidden lg:block text-sm text-text-secondary">
                    {user.username}
                  </span>
                </div>
              </Dropdown>
            ) : (
              <Link
                to="/login"
                className="btn-brand text-sm py-1.5 px-4"
              >
                登录
              </Link>
            )}

            {/* 移动端菜单按钮 */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              {isMobileMenuOpen ? (
                <CloseOutlined className="text-lg" />
              ) : (
                <MenuOutlined className="text-lg" />
              )}
            </button>
          </div>
        </div>

        {/* 搜索框展开 */}
        {isSearchOpen && (
          <div className="pb-4 animate-fade-in">
            <Input.Search
              placeholder="搜索车型、品牌..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onSearch={handleSearch}
              size="large"
              autoFocus
              className="max-w-2xl mx-auto"
            />
          </div>
        )}
      </div>

      {/* 移动端菜单 */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-bg-secondary border-t border-border animate-fade-in">
          <nav className="container-main py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block py-3 px-4 rounded-widget transition-colors ${
                  location.pathname === link.path
                    ? 'bg-brand/10 text-brand'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <Link
                to="/login"
                className="block py-3 px-4 text-brand font-medium"
              >
                登录 / 注册
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}

export default Header
