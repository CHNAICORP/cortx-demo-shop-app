import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeFromCart, clearCart, createOrder } from '../api';
import { CartItem } from '../types';

export default function CartPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const fetchCart = useCallback(() => {
    getCart()
      .then(setItems)
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQty = async (id: number, qty: number) => {
    if (qty < 1) return;
    await updateCartItem(id, qty);
    fetchCart();
  };

  const handleRemove = async (id: number) => {
    await removeFromCart(id);
    fetchCart();
  };

  const handleClear = async () => {
    await clearCart();
    fetchCart();
  };

  const handleCheckout = async () => {
    try {
      const result = await createOrder();
      setToast(`🎉 订单创建成功！订单号: #${result.order.id}`);
      setTimeout(() => {
        setToast('');
        navigate('/orders');
      }, 2000);
    } catch (err: any) {
      setToast(err.message || '下单失败');
      setTimeout(() => setToast(''), 2000);
    }
  };

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="container">
      {toast && <div className={`toast ${toast.includes('失败') ? 'error' : ''}`}>{toast}</div>}

      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>🛒 购物车</h1>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <h3>购物车空空如也</h3>
          <p>快去选购心仪的商品吧！</p>
          <button className="btn-primary" onClick={() => navigate('/')}>去购物</button>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image_url} alt={item.name} className="cart-item-image"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="%23f1f5f9"><rect width="100" height="100"/></svg>'; }}
                />
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">{item.price}</div>
                </div>
                <div className="cart-item-qty">
                  <button className="cart-qty-btn" onClick={() => handleQty(item.id, item.quantity - 1)}>−</button>
                  <span className="cart-qty-value">{item.quantity}</span>
                  <button className="cart-qty-btn" onClick={() => handleQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--danger)', minWidth: 80, textAlign: 'right' }}>
                  ¥{(item.price * item.quantity).toFixed(2)}
                </div>
                <button className="cart-item-remove" onClick={() => handleRemove(item.id)}>删除</button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <button className="btn-secondary" onClick={handleClear} style={{ padding: '10px 20px', fontSize: 14 }}>
              清空购物车
            </button>
            <div className="cart-total">
              合计: <span>¥{total.toFixed(2)}</span>
            </div>
            <button className="btn-primary" onClick={handleCheckout}>
              💳 立即结算
            </button>
          </div>
        </>
      )}
    </div>
  );
}
