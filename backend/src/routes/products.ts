// ============ 商品路由 ============

import { Router, Request, Response } from 'express';
import { getDb } from '../database';

const router = Router();

// 获取商品列表 (支持分类筛选 + 搜索 + 分页)
router.get('/', (req: Request, res: Response) => {
  try {
    const { category, search, page = '1', limit = '12' } = req.query;
    const db = getDb();

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: (string | number)[] = [];

    if (category && category !== '全部') {
      sql += ' AND category = ?';
      params.push(String(category));
    }

    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // 获取总数
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const { total } = db.prepare(countSql).get(...params) as { total: number };

    // 分页
    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10)));
    const offset = (pageNum - 1) * limitNum;

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const products = db.prepare(sql).all(...params);

    res.json({
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: '获取商品列表失败', message: err.message });
  }
});

// 获取所有分类
router.get('/categories', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all() as { category: string }[];
    res.json(rows.map((r) => r.category));
  } catch (err: any) {
    res.status(500).json({ error: '获取分类失败', message: err.message });
  }
});

// 获取商品详情
router.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) {
      res.status(404).json({ error: '商品未找到' });
      return;
    }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: '获取商品详情失败', message: err.message });
  }
});

export default router;
