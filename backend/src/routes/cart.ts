// ============ 购物车路由 ============

import { Router, Request, Response } from 'express';
import { getDb } from '../database';
import { authMiddleware } from '../middleware';

const router = Router();

// 所有购物车路由需要认证
router.use(authMiddleware);

// 获取购物车
router.get('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const items = db.prepare(`
      SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.image_url, p.stock
      FROM carts c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
      ORDER BY c.id DESC
    `).all(req.user!.userId);

    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: '获取购物车失败', message: err.message });
  }
});

// 添加到购物车
router.post('/', (req: Request, res: Response) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    if (!product_id) {
      res.status(400).json({ error: '商品 ID 不能为空' });
      return;
    }

    const db = getDb();

    // 检查商品是否存在
    const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(product_id) as any;
    if (!product) {
      res.status(404).json({ error: '商品未找到' });
      return;
    }

    // 检查购物车是否已存在该商品
    const existing = db.prepare('SELECT * FROM carts WHERE user_id = ? AND product_id = ?').get(
      req.user!.userId,
      product_id
    ) as any;

    if (existing) {
      db.prepare('UPDATE carts SET quantity = quantity + ? WHERE id = ?').run(quantity, existing.id);
    } else {
      db.prepare('INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)').run(
        req.user!.userId,
        product_id,
        quantity
      );
    }

    res.json({ message: '已添加到购物车' });
  } catch (err: any) {
    res.status(500).json({ error: '添加购物车失败', message: err.message });
  }
});

// 更新购物车商品数量
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      res.status(400).json({ error: '数量最少为 1' });
      return;
    }

    const db = getDb();
    db.prepare('UPDATE carts SET quantity = ? WHERE id = ? AND user_id = ?').run(
      quantity,
      req.params.id,
      req.user!.userId
    );

    res.json({ message: '购物车已更新' });
  } catch (err: any) {
    res.status(500).json({ error: '更新购物车失败', message: err.message });
  }
});

// 删除购物车商品
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM carts WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.userId);
    res.json({ message: '已从购物车移除' });
  } catch (err: any) {
    res.status(500).json({ error: '删除失败', message: err.message });
  }
});

// 清空购物车
router.delete('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM carts WHERE user_id = ?').run(req.user!.userId);
    res.json({ message: '购物车已清空' });
  } catch (err: any) {
    res.status(500).json({ error: '清空购物车失败', message: err.message });
  }
});

export default router;
