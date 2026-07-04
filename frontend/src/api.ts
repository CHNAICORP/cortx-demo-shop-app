// ============ API 请求层 ============

const BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('shop_token');
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${url}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// 商品
export const getProducts = (params?: Record<string, string>) => {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  return request<any>(`/products${qs}`);
};

export const getProduct = (id: number) => request<any>(`/products/${id}`);

export const getCategories = () => request<string[]>('/products/categories');

// 认证
export const register = (data: { username: string; email: string; password: string }) =>
  request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) });

export const login = (data: { username: string; password: string }) =>
  request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) });

export const getMe = () => request<any>('/auth/me');

// 购物车
export const getCart = () => request<any[]>('/cart');

export const addToCart = (product_id: number, quantity = 1) =>
  request<any>('/cart', { method: 'POST', body: JSON.stringify({ product_id, quantity }) });

export const updateCartItem = (id: number, quantity: number) =>
  request<any>(`/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) });

export const removeFromCart = (id: number) =>
  request<any>(`/cart/${id}`, { method: 'DELETE' });

export const clearCart = () => request<any>('/cart', { method: 'DELETE' });

// 订单
export const createOrder = () => request<any>('/orders', { method: 'POST' });

export const getOrders = () => request<any[]>('/orders');

export const getOrder = (id: number) => request<any>(`/orders/${id}`);
