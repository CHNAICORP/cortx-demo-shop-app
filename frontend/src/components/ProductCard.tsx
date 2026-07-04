import { Link } from 'react-router-dom';
import { Product } from '../types';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`}>
        <img
          src={product.image_url}
          alt={product.name}
          className="product-card-image"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" fill="%23f1f5f9"><rect width="400" height="240"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="%2394a3b8" font-size="18">No Image</text></svg>';
          }}
        />
      </Link>
      <div className="product-card-body">
        <div className="product-card-category">{product.category}</div>
        <h3 className="product-card-name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-card-price">{product.price}</div>
        <div className="product-card-footer">
          <span className="product-card-rating">⭐ {product.rating}</span>
          <Link to={`/product/${product.id}`} className="product-card-btn">
            查看详情
          </Link>
        </div>
      </div>
    </article>
  );
}
