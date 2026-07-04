import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders } from '../api';
import { Order } from '../types';

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(() => {
    getOrders()
      .then(setOrders)
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div className="container">
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>📋 我的订单</h1>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>暂无订单</h3>
          <p>快去选购商品并下单吧！</p>
          <button className="btn-primary" onClick={() => navigate('/')}>去购物</button>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <strong>订单号: #{order.id}</strong>
                <span style={{ marginLeft: 16, color: 'var(--text-secondary)', fontSize: 13 }}>
                  {new Date(order.created_at).toLocaleString('zh-CN')}
                </span>
              </div>
              <span className={`order-status ${order.status}`}>{order.status}</span>
            </div>
            <div className="order-items">
              {order.items.map((item) => (
                <div key={item.id} className="order-item-row">
                  <span>{item.product_name} × {item.quantity}</span>
                  <span>¥{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="order-total">
              总计: ¥{order.total_amount.toFixed(2)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
