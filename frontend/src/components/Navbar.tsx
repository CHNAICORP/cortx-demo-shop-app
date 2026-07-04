import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { getCart } from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (!user) { setCartCount(0); return; }
    getCart().then(items => {
      const count = (items as any[]).reduce((sum: number, i: any) => sum + i.quantity, 0);
      setCartCount(count);
    }).catch(() => {});
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo">
          Shop<span>Mart</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className="nav-link">首页</Link>
          {user ? (
            <>
              <Link to="/cart" className="nav-link nav-cart-badge">
                🛒 购物车
                {cartCount > 0 && <span className="nav-cart-count">{cartCount}</span>}
              </Link>
              <Link to="/orders" className="nav-link">📋 订单</Link>
              <span className="nav-link" style={{ color: '#10b981', fontWeight: 600 }}>
                👤 {user.username}
              </span>
              <button onClick={handleLogout} className="nav-link" style={{ background: 'none' }}>
                退出
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">登录</Link>
              <Link to="/register" className="nav-link">注册</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
