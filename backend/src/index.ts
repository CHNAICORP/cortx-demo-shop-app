// ============ Express 应用入口 ============

import express from 'express';
import { initializeDatabase } from './database';
import { corsMiddleware, errorHandler, notFoundHandler } from './middleware';
import productsRouter from './routes/products';
import authRouter from './routes/auth';
import cartRouter from './routes/cart';
import ordersRouter from './routes/orders';

const app = express();
const PORT = process.env.PORT || 3001;

// --- 中间件 ---
app.use(express.json());
app.use(corsMiddleware);

// --- 路由 ---
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);

// --- 错误处理 ---
app.use(notFoundHandler);
app.use(errorHandler);

// --- 启动 ---
initializeDatabase();

app.listen(PORT, () => {
  console.log(`\n🛒 商城后端已启动: http://localhost:${PORT}`);
  console.log(`📦 API 文档:`);
  console.log(`   GET  /api/health          — 健康检查`);
  console.log(`   GET  /api/products         — 商品列表`);
  console.log(`   GET  /api/products/categories — 分类列表`);
  console.log(`   GET  /api/products/:id     — 商品详情`);
  console.log(`   POST /api/auth/register    — 用户注册`);
  console.log(`   POST /api/auth/login       — 用户登录`);
  console.log(`   GET  /api/auth/me          — 当前用户 [需JWT]`);
  console.log(`   GET  /api/cart             — 购物车 [需JWT]`);
  console.log(`   POST /api/cart             — 加入购物车 [需JWT]`);
  console.log(`   PUT  /api/cart/:id         — 更新数量 [需JWT]`);
  console.log(`   DEL  /api/cart/:id         — 移除商品 [需JWT]`);
  console.log(`   GET  /api/orders           — 订单列表 [需JWT]`);
  console.log(`   POST /api/orders           — 创建订单 [需JWT]`);
  console.log(`✅ 测试账号: testuser / test123456\n`);
});

export default app;
