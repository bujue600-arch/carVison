# Car Vision / 车视界

<p align="center">
  <strong>基于 3D 渲染的沉浸式在线看车平台</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-blue?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/Three.js-0.184-049EF4?logo=three.js" alt="Three.js" />
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql" alt="MySQL" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

---

## 项目简介

**车视界** 是一个面向汽车经销商、4S 店和汽车媒体平台的在线看车 Web 应用。用户可以通过 360° 交互式 3D 模型查看车辆细节，浏览车型列表、对比参数、预约试驾，并通过 AI 智能客服获取购车建议。

## 核心功能

### 3D 看车
- 基于 Three.js + React Three Fiber 的 360° 交互式 3D 车型展示
- 支持 glTF/GLB 模型格式，实时切换车身颜色
- WebGL 自动检测，不支持时降级为图片模式

### 车型浏览
- 分页车型列表，支持按品牌、类别、价格、关键词筛选和排序
- 车型详情页包含参数规格、图片集、3D 展示和相关推荐

### 车型对比
- 2-4 款车型并排对比，参数高亮最优值
- ECharts 雷达图可视化对比结果

### 试驾预约
- 用户选择经销商、日期时间，填写联系方式完成预约
- 管理员可管理预约状态：待确认 → 已确认 → 已完成 / 已取消

### AI 智能客服
- 基于 Dify 平台的 AI 对话机器人
- Server-Sent Events (SSE) 流式响应

### 用户系统
- 注册、登录（JWT 认证）、个人资料管理
- 收藏夹和浏览历史

### 管理后台
- 数据看板：用户数、车型数、试驾量、浏览量统计 + 趋势图
- 车型、品牌、用户、试驾预约的 CRUD 管理

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端框架** | React 18 + TypeScript |
| **构建工具** | Vite 5 |
| **UI 组件库** | Ant Design 5 |
| **样式方案** | Tailwind CSS 3.4 |
| **3D 渲染** | Three.js + React Three Fiber + Drei |
| **图表** | ECharts 6 + echarts-for-react |
| **状态管理** | Zustand 4 |
| **路由** | React Router DOM 6 |
| **HTTP 客户端** | Axios |
| **后端框架** | Express 4 + TypeScript |
| **ORM** | Prisma 5 |
| **数据库** | MySQL |
| **认证** | JWT + bcryptjs |
| **AI 集成** | Dify API (SSE) |

## 项目结构

```
mimo-car/
├── car-vision-frontend/          # 前端应用
│   ├── public/models/            # 3D 车型模型 (glTF)
│   └── src/
│       ├── pages/                # 页面组件
│       ├── components/           # 通用组件
│       │   ├── three/            # 3D 查看器组件
│       │   ├── chat/             # AI 聊天组件
│       │   └── layout/           # 布局组件
│       ├── services/             # API 服务层
│       ├── stores/               # Zustand 状态管理
│       └── utils/                # 工具函数
├── car-vision-backend/           # 后端 API 服务
│   ├── prisma/                   # 数据库 Schema 与种子数据
│   └── src/
│       ├── routes/               # API 路由
│       ├── middleware/            # 中间件
│       └── utils/                # 工具函数
└── docs/                         # 开发文档
```

## 快速开始

### 环境要求

- **Node.js** >= 18
- **MySQL** >= 8.0
- **npm** / **pnpm** / **yarn**

### 1. 克隆项目

```bash
git clone https://github.com/<your-username>/mimo-car.git
cd mimo-car
```

### 2. 后端配置

```bash
cd car-vision-backend

# 安装依赖
npm install

# 配置环境变量（修改数据库连接信息）
# 编辑 .env 文件中的 DATABASE_URL
cp .env.example .env  # 如果有模板的话，否则手动编辑

# 初始化数据库
npm run prisma:generate    # 生成 Prisma Client
npm run prisma:push        # 同步 Schema 到数据库
npm run prisma:seed        # 导入种子数据

# 启动开发服务器（默认端口 3001）
npm run dev
```

### 3. 前端配置

```bash
cd car-vision-frontend

# 安装依赖
npm install

# 启动开发服务器（默认端口 5173）
npm run dev
```

### 4. 访问应用

- 前端：http://localhost:5173
- 后端 API：http://localhost:3001/api

### 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | `admin` | `admin123` |
| 普通用户 | `testuser` | `test123` |

## 环境变量

### 后端 (`car-vision-backend/.env`)

```env
DATABASE_URL="mysql://root:password@localhost:3306/car_vision"
JWT_SECRET="your-jwt-secret"
PORT=3001
CORS_ORIGIN="http://localhost:5173"
DIFY_API_BASE="https://api.dify.ai/v1"
DIFY_APP_API_KEY="your-dify-api-key"
```

### 前端 (`car-vision-frontend/.env`)

```env
VITE_DIFY_API_BASE="http://localhost:3001/api"
VITE_DIFY_APP_API_KEY="your-dify-api-key"
```

## 可用脚本

### 后端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热重载） |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run prisma:generate` | 生成 Prisma Client |
| `npm run prisma:push` | 同步 Schema 到数据库 |
| `npm run prisma:migrate` | 创建数据库迁移 |
| `npm run prisma:seed` | 运行种子数据 |

### 前端

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |

## 预置数据

种子数据包含：

- **6 个品牌**：特斯拉、比亚迪、蔚来、宝马、奔驰、小米
- **16 款车型**：涵盖轿车、SUV、MPV、跑车、新能源等类别
- **3 个 3D 模型**：奔驰 E 级、奔驰 GLC、小米 SU7

## 设计规范

项目采用深色主题的豪华汽车媒体风格：

| 元素 | 值 |
|------|------|
| 品牌色 | `#C0A366` (香槟金) |
| 背景色 | `#0A0A0A` |
| 卡片背景 | `#141414` / `#1A1A1A` |
| 圆角 | 小组件 8px / 卡片 12px |

## License

[MIT](LICENSE)

---

<p align="center">
  <sub>Built with Car Vision Team</sub>
</p>
