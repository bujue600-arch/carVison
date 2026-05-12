import { Link } from 'react-router-dom'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-bg-secondary border-t border-border">
      <div className="container-main py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {/* 关于我们 */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              关于车视界
            </h3>
            <p className="text-body text-sm leading-relaxed">
              车视界是一个创新的汽车3D可视化展示平台，致力于为用户提供沉浸式的在线看车体验。通过先进的3D技术，让您可以随时随地全方位了解心仪车型。
            </p>
          </div>

          {/* 快速链接 */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              快速链接
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  to="/cars"
                  className="text-sm text-text-secondary hover:text-brand transition-colors"
                >
                  全部车型
                </Link>
              </li>
              <li>
                <Link
                  to="/compare"
                  className="text-sm text-text-secondary hover:text-brand transition-colors"
                >
                  车型对比
                </Link>
              </li>
              <li>
                <Link
                  to="/user/drives"
                  className="text-sm text-text-secondary hover:text-brand transition-colors"
                >
                  预约试驾
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-sm text-text-secondary hover:text-brand transition-colors"
                >
                  登录 / 注册
                </Link>
              </li>
            </ul>
          </div>

          {/* 联系方式 */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              联系我们
            </h3>
            <ul className="space-y-2.5 text-sm text-text-secondary">
              <li className="flex items-center space-x-2">
                <span className="text-brand">邮箱</span>
                <span>contact@carvision.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-brand">电话</span>
                <span>400-888-8888</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="text-brand">地址</span>
                <span>北京市朝阳区科技园A座</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 底部版权 */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            <p className="text-xs text-text-tertiary">
              © {currentYear} 车视界 Car Vision. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-xs text-text-tertiary">
              <span className="hover:text-text-secondary cursor-pointer transition-colors">
                隐私政策
              </span>
              <span className="hover:text-text-secondary cursor-pointer transition-colors">
                用户协议
              </span>
              <span className="hover:text-text-secondary cursor-pointer transition-colors">
                帮助中心
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
