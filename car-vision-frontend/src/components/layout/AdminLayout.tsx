import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { Layout, Menu, Avatar, Button, Dropdown, message } from 'antd'
import {
  DashboardOutlined,
  CarOutlined,
  ShopOutlined,
  OrderedListOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '@/stores/useAuthStore'

const { Sider, Content, Header } = Layout

const menuItems = [
  { key: '/admin', icon: <DashboardOutlined />, label: '数据概览' },
  { key: '/admin/cars', icon: <CarOutlined />, label: '车型管理' },
  { key: '/admin/brands', icon: <ShopOutlined />, label: '品牌管理' },
  { key: '/admin/orders', icon: <OrderedListOutlined />, label: '试驾订单' },
  { key: '/admin/users', icon: <UserOutlined />, label: '用户管理' },
]

const breadcrumbMap: Record<string, string> = {
  '/admin': '数据概览',
  '/admin/cars': '车型管理',
  '/admin/brands': '品牌管理',
  '/admin/orders': '试驾订单',
  '/admin/users': '用户管理',
}

const AdminLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [collapsed, setCollapsed] = useState(false)

  // 路由保护：非 admin 跳转登录
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      message.error('需要管理员权限')
      navigate('/login')
    }
  }, [isAuthenticated, user, navigate])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userMenuItems = [
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ]

  // 匹配当前菜单 key
  const selectedKey = menuItems.find(
    (item) => item.key !== '/admin' && location.pathname.startsWith(item.key)
  )?.key || '/admin'

  return (
    <Layout className="min-h-screen">
      {/* 侧边栏 */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={220}
        trigger={null}
        className="admin-sider"
        style={{ background: '#0D0D0D', borderRight: '1px solid #262626' }}
      >
        {/* Logo */}
        <div
          className="h-16 flex items-center justify-center border-b border-[#262626] cursor-pointer"
          onClick={() => navigate('/')}
        >
          <span className="text-[#C0A366] font-bold text-xl">
            {collapsed ? 'CV' : '车视界'}
          </span>
        </div>

        {/* 菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: 'transparent', borderRight: 'none' }}
          theme="dark"
        />

        {/* 底部收起按钮 */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ color: '#8C8C8C' }}
          />
        </div>
      </Sider>

      {/* 右侧内容区 */}
      <Layout>
        {/* 顶部栏 */}
        <Header
          style={{ background: '#0D0D0D', borderBottom: '1px solid #262626' }}
          className="px-6 flex items-center justify-between"
        >
          {/* 面包屑 */}
          <div className="flex items-center space-x-2 text-sm">
            <Link to="/admin" className="text-[#8C8C8C] hover:text-[#C0A366]">
              管理后台
            </Link>
            {selectedKey !== '/admin' && (
              <>
                <span className="text-[#595959]">/</span>
                <span className="text-[#F5F5F5]">{breadcrumbMap[selectedKey]}</span>
              </>
            )}
          </div>

          {/* 用户信息 */}
          <div className="flex items-center space-x-4">
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="flex items-center space-x-2 cursor-pointer">
                <Avatar
                  size="small"
                  icon={<UserOutlined />}
                  style={{ backgroundColor: 'rgba(192,163,102,0.2)', color: '#C0A366' }}
                />
                <span className="text-sm text-[#F5F5F5]">{user?.username || 'Admin'}</span>
              </div>
            </Dropdown>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={() => navigate('/')}
              style={{ color: '#8C8C8C' }}
            >
              返回前台
            </Button>
          </div>
        </Header>

        {/* 主内容区 */}
        <Content className="p-6" style={{ background: '#0A0A0A', minHeight: 'calc(100vh - 64px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default AdminLayout
