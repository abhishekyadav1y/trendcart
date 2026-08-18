import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, discountPercent } from '../utils/format';
import CountdownTimer from './CountdownTimer';

export default function ProductCard({ product }) {
  const { cartLines, addToCart, updateQty } = useCart();
  const { showToast } = useToast();

  const line = cartLines.find((l) => l.product.id === product.id);
  const qty = line ? line.qty : 0;
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const discount = discountPercent(product.price, product.mrp);

  const handleAdd = () => {
    addToCart(product.id, 1);
    showToast(`${product.name} added to cart`);
  };

  return (
    <div className="tc-card h-100">
      <div className="tc-card__media">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.tag && <span className="tc-card__tag">{product.tag}</span>}
        {discount > 0 && <span className="tc-card__discount">{discount}% OFF</span>}
        {outOfStock && <div className="tc-card__oos-overlay">Out of stock</div>}
      </div>

      <div className="tc-card__body">
        <h3 className="tc-card__title">{product.name}</h3>

        <div className="tc-card__rating" aria-label={`Rated ${product.rating} out of 5`}>
          ★ {product.rating}
        </div>

        <div className="tc-card__price">
          <span className="tc-card__price-now">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <span className="tc-card__price-mrp">{formatINR(product.mrp)}</span>
          )}
        </div>

        {!outOfStock && (
          <p className={`tc-card__stock ${lowStock ? 'tc-card__stock--low' : ''}`}>
            {lowStock ? `Only ${product.stock} left in stock` : 'In stock'}
          </p>
        )}

        {!outOfStock && <CountdownTimer endTime={product.dealEndsAt} compact />}

        <div className="tc-card__cta">
          {outOfStock ? (
            <button className="btn tc-btn tc-btn--disabled" disabled>
              Notify me
            </button>
          ) : qty === 0 ? (
            <button className="btn tc-btn tc-btn--primary w-100" onClick={handleAdd}>
              Add to cart
            </button>
          ) : (
            <div className="tc-qty-stepper w-100">
              <button
                className="tc-qty-stepper__btn"
                onClick={() => updateQty(product.id, qty - 1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="tc-qty-stepper__value">{qty}</span>
              <button
                className="tc-qty-stepper__btn"
                onClick={() => updateQty(product.id, qty + 1)}
                disabled={qty >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
