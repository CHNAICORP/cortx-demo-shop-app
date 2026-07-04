import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts, getCategories } from '../api';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '全部');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), limit: '12' };
      if (activeCategory !== '全部') params.category = activeCategory;
      if (search) params.search = search;

      setSearchParams(params);
      const data = await getProducts(params);
      setProducts(data.products);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error('获取商品失败:', err);
    } finally {
      setLoading(false);
    }
  }, [page, activeCategory, search, setSearchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <h1>发现你的下一件好物</h1>
        <p>精选品质商品，享受卓越购物体验</p>
        <form className="hero-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="搜索商品..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">搜索</button>
        </form>
      </section>

      {/* 分类 */}
      <div className="container">
        <div className="category-bar">
          <button
            className={`category-tag ${activeCategory === '全部' ? 'active' : ''}`}
            onClick={() => { setActiveCategory('全部'); setPage(1); }}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-tag ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => { setActiveCategory(cat); setPage(1); }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 商品列表 */}
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>未找到相关商品</h3>
            <p>试试其他关键词或分类吧</p>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            {/* 分页 */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                <button
                  className="category-tag"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← 上一页
                </button>
                <span style={{ padding: '8px 16px', fontWeight: 600 }}>
                  {page} / {totalPages}
                </span>
                <button
                  className="category-tag"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  下一页 →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
