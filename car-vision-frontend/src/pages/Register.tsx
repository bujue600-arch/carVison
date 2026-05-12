import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Form, Input, Button, message } from 'antd'
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
} from '@ant-design/icons'
import { useAuthStore } from '@/stores/useAuthStore'

interface RegisterForm {
  username: string
  password: string
  confirmPassword: string
  email?: string
}

const Register = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuthStore()

  const handleRegister = async (values: RegisterForm) => {
    setLoading(true)
    try {
      await register({
        username: values.username,
        password: values.password,
        email: values.email || undefined,
      })
      message.success('注册成功，请登录')
      navigate('/login')
    } catch (err: any) {
      const msg = err?.response?.data?.message || '注册失败，请稍后重试'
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
            加入我们，开启您的看车之旅
            <br />
            发现心仪的座驾
          </p>
        </div>
      </div>

      {/* 右侧注册表单区 */}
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
            <h2 className="text-3xl font-bold text-text-primary mb-2">创建账号</h2>
            <p className="text-text-tertiary">注册以体验完整的看车服务</p>
          </div>

          {/* 注册表单 */}
          <Form
            name="register"
            onFinish={handleRegister}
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
                placeholder="请输入用户名（3-20字符）"
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 个字符' },
                { max: 20, message: '密码最多 20 个字符' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-text-tertiary" />}
                placeholder="请输入密码（6-20字符）"
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: '请确认密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'))
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-text-tertiary" />}
                placeholder="请再次输入密码"
                iconRender={(visible) =>
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                }
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-text-tertiary" />}
                placeholder="邮箱（选填）"
                className="!bg-bg-secondary !border-border !text-text-primary hover:!border-brand focus:!border-brand"
              />
            </Form.Item>

            {/* 密码强度提示 */}
            <Form.Item
              noStyle
              shouldUpdate={(prev, cur) => prev.password !== cur.password}
            >
              {({ getFieldValue }) => {
                const password = getFieldValue('password') || ''
                let strength = ''
                let color = ''
                if (password.length >= 12) {
                  strength = '强'
                  color = 'text-green-500'
                } else if (password.length >= 8) {
                  strength = '中'
                  color = 'text-yellow-500'
                } else if (password.length >= 6) {
                  strength = '弱'
                  color = 'text-orange-500'
                }
                return strength ? (
                  <div className={`text-xs ${color} mb-4`}>
                    密码强度：{strength}
                  </div>
                ) : null
              }}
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
                注册
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center mt-6">
            <span className="text-text-tertiary text-sm">
              已有账号？{' '}
              <Link to="/login" className="text-brand hover:text-brand/80 font-medium transition-colors">
                立即登录
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
