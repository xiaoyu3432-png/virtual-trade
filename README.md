# VirtualTrade - 虚拟商品交易平台

一个安全、便捷的 C2C 虚拟商品交易平台，支持游戏账号、会员订阅、充值卡密、数字内容等全品类交易。

## ✨ 功能特性

### 🛒 买家功能
- 浏览商品、搜索、分类筛选
- 余额充值、在线购买
- 自动发货（卡密即时发放）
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
- 卖家入驻审核
- 商品管理（上架/暂停/删除）
- 手动添加用户余额
- 纠纷处理
- 平台数据统计（GMV、佣金收入）

### 🎧 客服功能
- 纠纷工单处理
- 与买家/卖家沟通

### 🔐 认证系统
- 邮箱密码登录
- 角色选择注册（买家/卖家）
- 卖家注册需管理员审核
- JWT 会话管理

### 💬 消息系统
- 买家卖家实时聊天
- 未读消息红色提示
- 消息已读/未读状态
- 对话列表管理

### 🎨 UI 特性
- 深色/浅色模式切换
- 中英文国际化
- 响应式设计
- shadcn/ui 组件库

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 15 (App Router) + TypeScript |
| UI | shadcn/ui + Tailwind CSS |
| 数据库 | PostgreSQL 16 |
| 缓存 | Redis 7 |
| ORM | Drizzle ORM |
| 认证 | Auth.js v5 (NextAuth) |
| 部署 | Docker + Nginx |

## 🚀 一键启动

### 前置要求
- Docker
- Docker Compose

### 启动命令

```bash
# 克隆项目
git clone <repository-url>
cd virtual-trade

# 一键启动
docker compose up -d
```

启动后访问 http://localhost 即可。

### 首次启动

首次启动会自动：
1. 创建数据库表
2. 初始化测试数据
3. 创建管理员账号

## 📋 测试账号

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@test.com | 123456 |
| 卖家 | seller@test.com | 123456 |
| 买家 | buyer@test.com | 123456 |
| 客服 | support@test.com | 123456 |

## 🔧 开发环境

### 本地开发

```bash
# 安装依赖
npm install

# 启动数据库
docker compose up -d postgres redis

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入数据库连接信息

# 运行数据库迁移
npx drizzle-kit migrate

# 初始化测试数据
npx tsx scripts/seed.ts
npx tsx scripts/create-admin.ts

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### 数据库管理

```bash
# 生成迁移文件
npx drizzle-kit generate

# 运行迁移
npx drizzle-kit migrate

# 打开数据库管理界面
npx drizzle-kit studio
```

## 📁 项目结构

```
virtual-trade/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # 登录/注册页面
│   │   ├── (main)/             # 主站页面
│   │   │   ├── products/       # 商品
│   │   │   ├── orders/         # 订单
│   │   │   ├── chat/           # 聊天
│   │   │   ├── seller/         # 卖家中心
│   │   │   ├── admin/          # 管理面板
│   │   │   ├── support/        # 客服
│   │   │   └── profile/        # 个人中心
│   │   └── api/                # API 路由
│   ├── components/             # UI 组件
│   ├── lib/                    # 核心库
│   │   ├── db/                 # 数据库
│   │   ├── auth/               # 认证
│   │   ├── redis/              # Redis
│   │   └── i18n/               # 国际化
│   └── types/                  # TypeScript 类型
├── scripts/                    # 工具脚本
├── nginx/                      # Nginx 配置
├── drizzle/                    # 数据库迁移
├── Dockerfile                  # Docker 镜像
├── docker-compose.yml          # Docker 编排
└── docker-entrypoint.sh        # 启动脚本
```

## 🔐 权限说明

| 角色 | 可访问页面 |
|------|-----------|
| 买家 | 首页、商品、订单、个人中心、聊天、客服 |
| 卖家 | 卖家中心（概览、商品、订单）、个人中心、聊天 |
| 管理员 | 管理面板（全部功能） |
| 客服 | 客服工作台 |

## 📝 API 接口

### 认证
- `POST /api/auth/login` - 登录
- `POST /api/auth/register` - 注册
- `GET /api/auth/me` - 获取当前用户

### 商品
- `GET /api/products/search` - 搜索商品
- `POST /api/seller/products` - 发布商品
- `PUT /api/seller/products/[id]` - 编辑商品
- `PATCH /api/seller/products/[id]` - 商品操作（上架/暂停/删除）

### 订单
- `POST /api/orders` - 创建订单
- `POST /api/orders/[id]/pay` - 支付订单
- `POST /api/orders/[id]/confirm` - 确认收货
- `POST /api/orders/[id]/cancel` - 取消订单

### 聊天
- `POST /api/chat/send` - 发送消息
- `GET /api/chat/unread` - 获取未读数
- `POST /api/chat/[orderId]/read` - 标记已读
- `DELETE /api/chat/[orderId]` - 删除对话

### 钱包
- `POST /api/wallet/deposit` - 充值
- `POST /api/seller/withdraw` - 提现

### 管理员
- `GET /api/admin/users` - 搜索用户
- `POST /api/admin/add-balance` - 添加余额
- `POST /api/admin/add-user` - 创建客服账号
- `POST /api/admin/seller-apps/[id]` - 审核卖家申请
- `PATCH /api/admin/users/[id]` - 用户管理
- `PATCH /api/admin/products/[id]` - 商品管理

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License
