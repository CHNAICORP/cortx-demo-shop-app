// ============ 认证路由 ============

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../database';
import { JWT_SECRET } from '../middleware';
import { authMiddleware } from '../middleware';

const router = Router();

// 注册
router.post('/register', (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({ error: '用户名、邮箱和密码不能为空' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: '密码长度至少 6 位' });
      return;
    }

    const db = getDb();

    // 检查用户是否存在
    const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
    if (existing) {
      res.status(409).json({ error: '用户名或邮箱已被注册' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)').run(
      username,
      email,
      passwordHash
    );

    const token = jwt.sign(
      { userId: result.lastInsertRowid, username, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: '注册成功',
      token,
      user: { id: result.lastInsertRowid, username, email },
    });
  } catch (err: any) {
    res.status(500).json({ error: '注册失败', message: err.message });
  }
});

// 登录
router.post('/login', (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ error: '用户名和密码不能为空' });
      return;
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      res.status(401).json({ error: '用户名或密码错误' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: '登录成功',
      token,
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (err: any) {
    res.status(500).json({ error: '登录失败', message: err.message });
  }
});

// 获取当前用户信息
router.get('/me', authMiddleware, (req: Request, res: Response) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?').get(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: '用户未找到' });
      return;
    }
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: '获取用户信息失败', message: err.message });
  }
});

export default router;
