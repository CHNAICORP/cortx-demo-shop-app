# 🛒 Shop-App — 企业级购物网站

## 里程碑

### M1: 项目结构 + 后端数据库层
- [x] 创建完整目录结构
- [x] backend/package.json + tsconfig.json
- [x] SQLite 数据库自动建表 + 种子数据 (10+商品)
- [x] bcrypt 密码加密 + JWT 工具函数

### M2: 后端 API 路由 + 中间件
- [x] Express 入口 + CORS + 错误处理中间件
- [x] JWT 认证中间件
- [x] /api/products — 商品列表 + 详情
- [x] /api/auth — 注册 + 登录
- [x] /api/cart — 购物车 CRUD
- [x] /api/orders — 订单创建 + 列表

### M3: 前端 React + Vite + TypeScript
- [x] Vite 项目配置
- [x] 首页商品展示 (ProductCard 组件)
- [x] 商品详情页
- [x] 购物车管理页面
- [x] 用户登录/注册页
- [x] 订单提交 + 订单列表页
- [x] AuthContext 全局状态
- [x] 现代化 UI 样式

### M4: 安装依赖 + 构建 + 验证
- [x] npm install 前后端 (backend 154 pkgs, frontend 74 pkgs, 0 vulns)
- [x] TypeScript 编译检查 (两端均 0 错误通过)
- [x] 启动并验证 — 后端 :3001 ✅ | 前端 :5173 ✅ | API 返回 10 商品正常
