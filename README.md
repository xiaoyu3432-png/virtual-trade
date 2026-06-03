# VirtualTrade - 虚拟商品交易平台

一个安全、便捷的 C2C 虚拟商品交易平台，支持游戏账号、会员订阅、充值卡密、数字内容等全品类交易。

## 📸 界面预览

### 登录 & 注册
| 登录 | 注册 |
|------|------|
| ![登录](img/Snipaste_2026-06-03_17-52-22.png) | ![注册](img/Snipaste_2026-06-03_17-53-37.png) |

### 买家端
| 首页 | 个人中心 |
|------|----------|
| ![首页](img/Snipaste_2026-06-03_17-52-47.png) | ![个人中心](img/Snipaste_2026-06-03_17-53-46.png) |

### 卖家端
| 卖家概览 | 订单管理 | 实时聊天 |
|----------|----------|----------|
| ![卖家概览](img/Snipaste_2026-06-03_17-54-38.png) | ![订单管理](img/Snipaste_2026-06-03_17-54-48.png) | ![聊天](img/Snipaste_2026-06-03_17-54-02.png) |

### 管理后台
| 用户管理 | 角色权限 | 添加客服 |
|----------|----------|----------|
| ![用户管理](img/Snipaste_2026-06-03_17-53-18.png) | ![角色权限](img/Snipaste_2026-06-03_17-53-46.png) | ![添加客服](img/Snipaste_2026-06-03_17-54-24.png) |

---

## ✨ 功能特性

### 🛒 买家功能
- 浏览商品、搜索、分类筛选
- 余额快速充值（选择金额 → 确认充值）
- 在线购买，卡密即时发放（弹窗展示 + 一键复制）
- 同一商品可重复购买
- 订单管理、确认收货
- 联系卖家、在线聊天
- 纠纷发起与协商

### 🏪 卖家功能
- 商品发布与管理（支持批量卡密导入）
- 商品编辑（价格、图片、描述、分类）
- 订单查看与销售统计
- 余额提现
- 与买家实时聊天

### 🛡️ 管理员功能
- 用户管理（角色调整、封禁/解封）
- **买家余额充值**（直接在用户列表中操作，金额实时到账）
- 卖家入驻审核
- 商品管理（上架/暂停/删除）
- 纠纷处理
- 平台数据统计（GMV、佣金收入）

### 🎧 客服功能
- 纠纷工单处理
- 与买家/卖家沟通

### 🔐 认证系统
- 邮箱密码登录
- 角色选择注册（买家/卖家）
- 卖家注册需管理员审核
- JWT 会话管理（NextAuth v5）

### 💬 消息系统
- 买家卖家实时聊天
- 未读消息红色提示
- 消息已读/未读状态
- 对话列表管理

### 🎨 UI 特性
- 深色/浅色模式切换
- 中英文国际化
- 响应式设计（移动优先）
- shadcn/ui 组件库

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) + React 19 + TypeScript 5 |
| UI | shadcn/ui + Tailwind CSS 4 |
| 数据库 | PostgreSQL 16 (Drizzle ORM) |
| 缓存 | Redis 7 (ioredis) |
| 认证 | NextAuth v5 (Auth.js) |
| 校验 | Zod |
| 部署 | Docker Compose + Nginx |

## 🚀 快速启动

### 前置要求
- Docker & Docker Compose
- Node.js 20+

### 生产部署（Docker）

```bash
# 克隆项目
git clone <repository-url>
cd virtual-trade

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入 AUTH_SECRET 等配置

# 一键启动
docker compose up -d
```

启动后访问 http://localhost 即可。

### 本地开发

```bash
# 安装依赖
npm install

# 启动数据库和缓存
docker compose up -d postgres redis

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入数据库连接信息

# 推送数据库结构
npx drizzle-kit push

# 初始化测试数据
npx tsx scripts/seed.ts
npx tsx scripts/create-admin.ts

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

## 📋 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@test.com | 123456 |
| 卖家 | seller@test.com | 123456 |
| 买家 | buyer@test.com | 123456 |
| 客服 | support@test.com | 123456 |

## ⚡ 性能优化

| 优化项 | 技术方案 | 效果 |
|--------|----------|------|
| 图片加载 | Next.js Image 组件（AVIF/WebP 自动转换、懒加载、响应式尺寸） | 图片体积减少 25-40% |
| SSR 流式渲染 | Suspense 骨架屏 + 流式 SSR | FCP 即时反馈 |
| 数据缓存 | Redis 缓存热点查询（分类 5min、商品 30s） | DB 负载降低 60-80% |
| 轮询优化 | MessageBadge 30s 间隔 + 页面可见性检测 | 请求减少 83% |
| 包体积 | lucide-react Tree Shaking、CSS 优化 | 首屏 JS 减少 |
| SEO | 商品页动态 metadata（标题、描述、OG 图片） | 搜索引擎友好 |

## 📁 项目结构

```
virtual-trade/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # 登录/注册
│   │   ├── (main)/                   # 主站
│   │   │   ├── products/             # 商品浏览 & 详情
│   │   │   ├── orders/               # 订单管理
│   │   │   ├── chat/                 # 实时聊天
│   │   │   ├── seller/               # 卖家中心
│   │   │   ├── admin/                # 管理面板
│   │   │   │   ├── users/            # 用户管理（含余额充值）
│   │   │   │   ├── products/         # 商品审核
│   │   │   │   ├── orders/           # 订单总览
│   │   │   │   ├── disputes/         # 纠纷仲裁
│   │   │   │   ├── seller-apps/      # 卖家审核
│   │   │   │   └── roles/            # 角色权限
│   │   │   ├── support/              # 客服系统
│   │   │   └── profile/              # 个人中心（钱包）
│   │   └── api/                      # API 路由
│   ├── components/                   # UI 组件
│   │   ├── ui/                       # shadcn/ui 基础组件
│   │   ├── layout/                   # 布局组件
│   │   ├── products/                 # 商品组件
│   │   └── orders/                   # 订单组件
│   ├── lib/                          # 核心库
│   │   ├── db/                       # 数据库（schema + queries）
│   │   ├── auth/                     # 认证
│   │   ├── redis/                    # Redis（连接 + 缓存层）
│   │   ├── i18n/                     # 国际化
│   │   └── utils/                    # 工具函数
│   └── middleware.ts                 # 路由守卫 & 权限控制
├── scripts/                          # 工具脚本
│   ├── seed.ts                       # 测试数据
│   ├── create-admin.ts               # 创建管理员
│   └── reset-users.ts                # 重置用户
├── nginx/                            # Nginx 配置
├── drizzle/                          # 数据库迁移
├── Dockerfile                        # Docker 镜像
└── docker-compose.yml                # Docker 编排
```

## 🔐 权限模型

| 角色 | 可访问页面 | 核心能力 |
|------|-----------|----------|
| 买家 | 首页、商品、订单、个人中心、聊天、客服 | 浏览购买、充值、评价、发起纠纷 |
| 卖家 | 卖家中心（概览、商品、订单）、个人中心、聊天 | 发布商品、管理库存、提现 |
| 管理员 | 管理面板（全部功能） | 用户管理、充值、审核、仲裁 |
| 客服 | 客服工作台 | 纠纷处理、沟通调解 |

路由守卫通过 `middleware.ts` 实现，未登录用户只能访问首页和商品页。

## 📡 API 接口

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册 |

### 商品
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/products/search` | 搜索商品 |
| POST | `/api/seller/products` | 发布商品 |
| PATCH | `/api/seller/products/[id]` | 编辑/上下架 |

### 订单
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/orders` | 创建订单（自动扣款+发货） |
| POST | `/api/orders/[id]/confirm` | 确认收货 |
| POST | `/api/orders/[id]/cancel` | 取消订单 |

### 聊天
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/chat/send` | 发送消息 |
| GET | `/api/chat/unread` | 未读消息数 |
| POST | `/api/chat/[orderId]/read` | 标记已读 |

### 钱包
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/wallet/deposit` | 余额充值 |
| POST | `/api/seller/withdraw` | 卖家提现 |

### 管理员
| 方法 | 路径 | 说明 |
|------|------|------|
| PATCH | `/api/admin/users/[id]` | 用户操作（改角色/封禁） |
| POST | `/api/admin/add-balance` | 为买家充值余额 |
| POST | `/api/admin/add-user` | 创建客服账号 |
| POST | `/api/admin/seller-apps/[id]` | 审核卖家申请 |
| PATCH | `/api/admin/products/[id]` | 商品管理 |

## 📄 许可证

MIT License
