// ============ 购物车商品行 ============

import { CartItem } from '../types';

interface Props {
  item: CartItem;
  onUpdate: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

export default function CartItemRow({ item, onUpdate, onRemove }: Props) {
  return (
    <div className="cart-item">
      <img src={item.image_url} alt={item.name} className="cart-item-image" />
      <div className="cart-item-info">
        <h4>{item.name}</h4>
        <span className="cart-item-price">¥{item.price.toLocaleString()}</span>
      </div>
      <div className="cart-item-quantity">
        <button
          className="btn btn-sm btn-outline"
          onClick={() => onUpdate(item.id, item.quantity - 1)}
          disabled={item.quantity <= 1}
        >
          −
        </button>
        <span className="quantity-value">{item.quantity}</span>
        <button
          className="btn btn-sm btn-outline"
          onClick={() => onUpdate(item.id, item.quantity + 1)}
          disabled={item.quantity >= item.stock}
        >
          +
        </button>
      </div>
      <div className="cart-item-subtotal">
        ¥{(item.price * item.quantity).toLocaleString()}
      </div>
      <button className="btn btn-sm btn-danger" onClick={() => onRemove(item.id)}>
        🗑️
      </button>
    </div>
  );
}
