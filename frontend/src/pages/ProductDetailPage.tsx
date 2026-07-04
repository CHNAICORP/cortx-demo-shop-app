import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct, addToCart } from '../api';
import { useAuth } from '../context/AuthContext';
import { Product } from '../types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!id) return;
    getProduct(Number(id))
      .then(setProduct)
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(product!.id);
      setToast('已添加到购物车 ✅');
      setTimeout(() => setToast(''), 2000);
    } catch (err: any) {
      setToast(err.message || '添加失败');
      setTimeout(() => setToast(''), 2000);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!product) return null;

  return (
    <div className="container">
      {toast && <div className="toast">{toast}</div>}

      <div className="product-detail">
        <img
          src={product.image_url}
          alt={product.name}
          className="product-detail-image"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" fill="%23f1f5f9"><rect width="600" height="400"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="%2394a3b8" font-size="24">No Image</text></svg>';
          }}
        />
        <div className="product-detail-info">
          <span className="product-detail-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="product-detail-price">{product.price}</div>
          <p className="product-detail-desc">{product.description}</p>
          <div className="product-detail-meta">
            <span>⭐ {product.rating} 分</span>
            <span>📦 库存 {product.stock} 件</span>
          </div>
          <div className="product-detail-actions">
            <button className="btn-primary" onClick={handleAddToCart}>
              🛒 加入购物车
            </button>
            <button className="btn-secondary" onClick={() => navigate(-1)}>
              ← 返回
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
