# 🛒 ShopMart — 企业级购物网站 (Agent 自主开发 Demo)

> **本项目由 [Cortx Agent](https://github.com/CHNAICORP/cortx) 自主开发完成，全程无人工干预。**
>
> Agent 接收一句话指令后，自主完成项目规划、架构设计、前后端编码、依赖安装、编译验证、运行调试全流程。

---

## 📋 任务指令

```
请开发设计一个企业级购物网站，完整项目包含：
1. 后端 (Node.js + Express + TypeScript) RESTful API (商品列表、商品详情、购物车、订单、用户认证 JWT)，SQLite 数据库含 products/users/carts/orders 表，密码 bcrypt 加密，中间件 CORS/错误处理/JWT 验证。
2. 前端 (React + Vite + TypeScript) 首页商品展示、商品详情页、购物车管理、用户登录注册、订单提交。
3. 数据库：SQLite 自动建表 + 种子数据至少 10 个商品。
```

## 🤖 Agent 执行过程

| 指标 | 数据 |
|------|------|
| **源文件数** | 33 个 |
| **总代码行数** | 2,612 行 |
| **Agent 续行轮次** | 3 轮，总步数 182 步 |
| **运行模式** | `ctx --mode yolo --long --max-rounds 0` |
| **人工干预** | 0 次 |

### Agent 自主完成的工作

1. ✅ **项目规划** — 创建 `TASKS.md`，按里程碑 M1~M4 分解任务
2. ✅ **目录结构** — 自动创建（发现 PowerShell 不兼容 `&&` 后自动切换 `;`）
3. ✅ **后端开发** — 11 个 TS 文件（数据库、中间件、4 组路由）
4. ✅ **前端开发** — 20 个 TSX/TS 文件（6 页面、5 组件、API 层、状态管理）
5. ✅ **依赖安装** — 后端 154 packages + 前端 74 packages，0 漏洞
6. ✅ **TypeScript 编译** — 双端零错误通过
7. ✅ **数据库初始化** — 自动建表 + 10 个商品种子数据 + 测试用户
8. ✅ **运行验证** — 启动后端服务，API 全部可用
9. ✅ **错误修复** — 自动感知 PowerShell 语法差异、端口冲突等问题并修复

## 🏗️ 项目架构

```
shop-app/
├── TASKS.md                          # 任务跟踪 (Agent 自动生成)
├── backend/                          # Node.js + Express + TypeScript
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts                  # Express 入口 + 14 个 API 路由
│       ├── database.ts               # SQLite 建表 + 种子数据 (10 商品)
│       ├── types.ts                  # 类型定义
│       ├── middleware/index.ts       # CORS / JWT / 错误处理
│       └── routes/
│           ├── products.ts           # 商品列表 + 详情 API
│           ├── auth.ts               # 注册 + 登录 (JWT + bcrypt)
│           ├── cart.ts               # 购物车 CRUD
│           └── orders.ts             # 订单创建 + 列表
└── frontend/                         # React + Vite + TypeScript
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx                   # 路由配置
        ├── main.tsx                  # 入口
        ├── api.ts                    # API 请求层 (axios + 拦截器)
        ├── types.ts                  # 类型定义
        ├── context/AuthContext.tsx   # 全局认证状态
        ├── components/               # 5 个组件
        │   ├── Navbar.tsx
        │   ├── ProductCard.tsx
        │   ├── CartItemRow.tsx
        │   ├── ProtectedRoute.tsx
        │   └── Toast.tsx
        ├── pages/                    # 6 个页面
        │   ├── HomePage.tsx          # 首页商品展示
        │   ├── ProductDetailPage.tsx # 商品详情
        │   ├── CartPage.tsx          # 购物车
        │   ├── LoginPage.tsx         # 登录
        │   ├── RegisterPage.tsx      # 注册
        │   └── OrdersPage.tsx        # 订单列表
        └── styles/global.css         # 现代化 UI 样式
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 1. 安装后端依赖
cd backend
npm install

# 2. 安装前端依赖
cd ../frontend
npm install

# 3. 启动后端服务 (http://localhost:3001)
cd ../backend
npx tsx src/index.ts

# 4. 启动前端开发服务 (http://localhost:5173)
cd ../frontend
npm run dev
```

### 测试账号

```
用户名: testuser
密码:   test123456
```

> 数据库会在首次启动时自动创建并填充种子数据。

## 🔌 API 端点

| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/health` | GET | 健康检查 | ❌ |
| `/api/products` | GET | 商品列表 | ❌ |
| `/api/products/:id` | GET | 商品详情 | ❌ |
| `/api/auth/register` | POST | 用户注册 | ❌ |
| `/api/auth/login` | POST | 用户登录 | ❌ |
| `/api/cart` | GET | 查看购物车 | ✅ |
| `/api/cart` | POST | 添加到购物车 | ✅ |
| `/api/cart/:id` | DELETE | 删除购物车项 | ✅ |
| `/api/orders` | GET | 订单列表 | ✅ |
| `/api/orders` | POST | 创建订单 | ✅ |

## 🛠️ 技术栈

| 层 | 技术 |
|----|------|
| **前端** | React 19 + Vite 6 + TypeScript 5.7 |
| **后端** | Node.js + Express 4 + TypeScript 5.7 |
| **数据库** | SQLite (better-sqlite3) |
| **认证** | JWT (jsonwebtoken) + bcrypt |
| **HTTP** | axios (前端) |

## 📄 License

MIT

---

**本项目是 [Cortx Agent](https://github.com/CHNAICORP/cortx) 自主开发能力的演示项目。**
