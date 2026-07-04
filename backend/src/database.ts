// ============ SQLite 数据库 + 种子数据 ============

import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_PATH = path.join(__dirname, '..', 'shop.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

export function initializeDatabase(): void {
  const db = getDb();

  // 建表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 100,
      rating REAL NOT NULL DEFAULT 4.5,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  // 检查是否已有种子数据
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (productCount.count > 0) return;

  console.log('🌱 正在写入种子数据...');

  // 种子商品 — 10 个精品商品
  const products = [
    {
      name: 'MacBook Pro 16" M3 Max',
      description: 'Apple M3 Max 芯片，16 核 CPU，40 核 GPU，64GB 统一内存，1TB SSD。专为专业创作者打造。',
      price: 24999,
      category: '笔记本电脑',
      image_url: 'https://picsum.photos/seed/macbook/400/400',
      stock: 50,
      rating: 4.9,
    },
    {
      name: 'iPhone 15 Pro Max',
      description: 'A17 Pro 芯片，钛金属设计，4800 万像素主摄，USB-C 接口，支持 5G。',
      price: 9999,
      category: '手机',
      image_url: 'https://picsum.photos/seed/iphone/400/400',
      stock: 200,
      rating: 4.8,
    },
    {
      name: 'Sony WH-1000XM5 降噪耳机',
      description: '行业领先降噪技术，30 小时续航，佩戴舒适，支持 LDAC 高清无线音频。',
      price: 2499,
      category: '耳机',
      image_url: 'https://picsum.photos/seed/sony/400/400',
      stock: 150,
      rating: 4.7,
    },
    {
      name: 'Dell UltraSharp U2723QE 4K 显示器',
      description: '27 英寸 4K IPS Black 面板，USB-C 90W 供电，内置 KVM，sRGB 100%。',
      price: 4299,
      category: '显示器',
      image_url: 'https://picsum.photos/seed/dell/400/400',
      stock: 80,
      rating: 4.6,
    },
    {
      name: 'Logitech MX Master 3S 鼠标',
      description: '8000 DPI 精准追踪，MagSpeed 电磁滚轮，USB-C 充电，跨设备 Flow 技术。',
      price: 699,
      category: '外设',
      image_url: 'https://picsum.photos/seed/logitech/400/400',
      stock: 300,
      rating: 4.8,
    },
    {
      name: 'Samsung T7 Shield 2TB 移动固态硬盘',
      description: 'USB 3.2 Gen2, 读写速度高达 1050MB/s，IP65 防尘防水，3 米抗跌落。',
      price: 1299,
      category: '存储',
      image_url: 'https://picsum.photos/seed/samsung-ssd/400/400',
      stock: 120,
      rating: 4.7,
    },
    {
      name: 'iPad Air M2 11"',
      description: 'M2 芯片，Liquid Retina 显示屏，支持 Apple Pencil Pro 和妙控键盘。',
      price: 4799,
      category: '平板电脑',
      image_url: 'https://picsum.photos/seed/ipad/400/400',
      stock: 90,
      rating: 4.7,
    },
    {
      name: 'NVIDIA GeForce RTX 4070 Ti',
      description: 'Ada Lovelace 架构，12GB GDDR6X，DLSS 3，光线追踪性能卓越。',
      price: 6499,
      category: '显卡',
      image_url: 'https://picsum.photos/seed/nvidia/400/400',
      stock: 60,
      rating: 4.8,
    },
    {
      name: 'Keychron Q1 Pro 机械键盘',
      description: '75% 布局，Gasket 结构，QMK/VIA 支持，热插拔，PBT 双色键帽。',
      price: 1399,
      category: '外设',
      image_url: 'https://picsum.photos/seed/keychron/400/400',
      stock: 180,
      rating: 4.6,
    },
    {
      name: 'Anker Prime 240W 氮化镓充电器',
      description: '3 口 USB-C，单口最高 140W，支持 PD 3.1，GaN 技术，折叠插脚。',
      price: 599,
      category: '配件',
      image_url: 'https://picsum.photos/seed/anker/400/400',
      stock: 400,
      rating: 4.5,
    },
  ];

  const insertProduct = db.prepare(
    'INSERT INTO products (name, description, price, category, image_url, stock, rating) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const insertAll = db.transaction(() => {
    for (const p of products) {
      insertProduct.run(p.name, p.description, p.price, p.category, p.image_url, p.stock, p.rating);
    }
  });
  insertAll();

  // 创建测试用户 (密码: test123456)
  const passwordHash = bcrypt.hashSync('test123456', 10);
  db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)').run(
    'testuser',
    'test@shop.com',
    passwordHash
  );

  console.log(`✅ 种子数据写入完成: ${products.length} 个商品 + 1 个测试用户`);
}
