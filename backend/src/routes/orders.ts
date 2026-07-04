// ============ 订单路由 ============

import { Router, Request, Response } from 'express';
import { getDb } from '../database';
import { authMiddleware } from '../middleware';

const router = Router();

router.use(authMiddleware);

// 创建订单 (从购物车结算)
router.post('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const userId = req.user!.userId;

    // 获取购物车商品
    const cartItems = db.prepare(`
      SELECT c.id as cart_id, c.quantity, p.id as product_id, p.name, p.price, p.stock
      FROM carts c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `).all(userId) as any[];

    if (cartItems.length === 0) {
      res.status(400).json({ error: '购物车为空，无法创建订单' });
      return;
    }

    // 检查库存
    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        res.status(400).json({ error: `商品 "${item.name}" 库存不足 (剩余 ${item.stock})` });
        return;
      }
    }

    const totalAmount = cartItems.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);

    // 事务: 创建订单 + 订单项 + 减库存 + 清空购物车
    const createOrder = db.transaction(() => {
      const orderResult = db.prepare('INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)').run(
        userId,
        totalAmount,
        'paid'
      );
      const orderId = orderResult.lastInsertRowid;

      const insertItem = db.prepare(
        'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)'
      );
      const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

      for (const item of cartItems) {
        insertItem.run(orderId, item.product_id, item.name, item.price, item.quantity);
        updateStock.run(item.quantity, item.product_id);
      }

      // 清空购物车
      db.prepare('DELETE FROM carts WHERE user_id = ?').run(userId);

      return orderId;
    });

    const orderId = createOrder();

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    res.status(201).json({ message: '订单创建成功', order, items: orderItems });
  } catch (err: any) {
    res.status(500).json({ error: '创建订单失败', message: err.message });
  }
});

// 获取用户订单列表
router.get('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const orders = db.prepare(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user!.userId) as any[];

    // 获取每个订单的商品明细
    const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const result = orders.map((order: any) => ({
      ...order,
      items: getItems.all(order.id),
    }));

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: '获取订单失败', message: err.message });
  }
});

// 获取单个订单详情
router.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(
      req.params.id,
      req.user!.userId
    );

    if (!order) {
      res.status(404).json({ error: '订单未找到' });
      return;
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
    res.json({ ...order as any, items });
  } catch (err: any) {
    res.status(500).json({ error: '获取订单详情失败', message: err.message });
  }
});

export default router;
