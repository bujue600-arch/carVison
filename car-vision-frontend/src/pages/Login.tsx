import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Form, Input, Button, message, Checkbox } from 'antd'
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons'
import { useAuthStore } from '@/stores/useAuthStore'

interface LoginForm {
  username: string
  password: string
  remember: boolean
}

const Login = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuthStore()

  const from = (location.state as { from?: string })?.from || '/'

  const handleLogin = async (values: LoginForm) => {
    setLoading(true)
    try {
      await login({ username: values.username, password: values.password })
      message.success('登录成功')
      navigate(from, { replace: true })
    } catch (err: any) {
      const msg = err?.response?.data?.message || '登录失败，请检查用户名和密码'
      message.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-bg-primary">
      {/* 左侧品牌展示区 */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 40%, #16213e 70%, #0f3460 100%)',
        }}
      >
        {/* 装饰性几何图形 */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-64 h-64 border border-brand/20 rounded-full" />
          <div className="absolute top-32 left-32 w-48 h-48 border border-brand/10 rounded-full" />
          <div className="absolute bottom-20 right-20 w-80 h-80 border border-brand/15 rounded-full" />
          <div className="absolute bottom-40 right-40 w-56 h-56 border border-brand/10 rounded-full" />
          <div className="absolute top-1/2 left-1/4 w-32 h-32 border border-brand/10 rotate-45" />
          <div className="absolute top-1/3 right-1/4 w-24 h-24 border border-brand/15 rotate-12" />
          {/* 渐变光晕 */}
          <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-brand/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        {/* 品牌内容 */}
        <div className="relative z-10 text-center px-12">
          <h1 className="text-6xl font-bold text-brand mb-6 tracking-wider">车视界</h1>
          <p className="text-xl text-text-secondary mb-4 tracking-widest">CAR VISION</p>
          <div className="w-24 h-0.5 bg-brand/60 mx-auto mb-8" />
          <p className="text-lg text-text-tertiary leading-relaxed max-w-md">
            探索未来出行方式
            <br />
            沉浸式看车新体验
          </p>
        </div>
      </div>

      {/* 右侧登录表单区 */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* 移动端 Logo */}
          <div className="lg:hidden text-center mb-10">
            <Link to="/" className="inline-block">
              <span className="text-4xl font-bold text-brand">车视界</span>
            </Link>
          </div>

          {/* 表单标题 */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-text-primary mb-2">欢迎回来</h2>
            <p className="text-text-tertiary">登录以开启您的看车之旅</p>
          </div>

          {/* 登录表单 */}
          <Form
            name="login"
            onFinish={handleLogin}
            autoComplete="off"
            layout="vertical"
            requiredMark={false}
            size="large"
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, message: '用户名至少 3 个字符' },
                { max: 20, message: '用户名最多 20 个字符' },
              ]}
            >
              <Input
                prefix={<UserOutlined className="text-text-tertiary" />}
                placeholder="请输入用户名"
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 个字符' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-text-tertiary" />}
                placeholder="请输入密码"
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            <Form.Item>
              <div className="flex items-center justify-between">
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox className="text-text-secondary">记住我</Checkbox>
                </Form.Item>
                <a
                  className="text-sm text-brand hover:text-brand/80 transition-colors cursor-pointer"
                  onClick={() => message.info('如需重置密码，请联系客服')}
                >
                  忘记密码？
                </a>
              </div>
            </Form.Item>

            <Form.Item>
              <Button
                htmlType="submit"
                block
                loading={loading}
                className="!h-12 !text-base !font-medium"
                style={{
                  backgroundColor: '#C0A366',
                  borderColor: '#C0A366',
                  color: '#0a0a0a',
                }}
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center mt-6">
            <span className="text-text-tertiary text-sm">
              还没有账号？{' '}
              <Link to="/register" className="text-brand hover:text-brand/80 font-medium transition-colors">
                立即注册
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
