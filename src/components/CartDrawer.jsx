import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';

export default function CartDrawer({ show, onClose, onCheckout }) {
  const { cartLines, totalItems, totalPrice, totalMrp, updateQty, removeFromCart } = useCart();
  const savings = totalMrp - totalPrice;

  return (
    <>
      <div className={`tc-drawer-backdrop ${show ? 'tc-drawer-backdrop--show' : ''}`} onClick={onClose} />
      <aside className={`tc-drawer ${show ? 'tc-drawer--open' : ''}`} aria-hidden={!show}>
        <div className="tc-drawer__header">
          <h2>Your cart ({totalItems})</h2>
          <button className="tc-modal__close" onClick={onClose} aria-label="Close cart">×</button>
        </div>

        {cartLines.length === 0 ? (
          <div className="tc-drawer__empty">
            <p>Your cart is empty.</p>
            <a href="#shop" className="btn tc-btn tc-btn--primary" onClick={onClose}>
              Browse products
            </a>
          </div>
        ) : (
          <>
            <div className="tc-drawer__lines">
              {cartLines.map(({ product, qty }) => (
                <div className="tc-line" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div className="tc-line__info">
                    <p className="tc-line__name">{product.name}</p>
                    <p className="tc-line__price">{formatINR(product.price)} each</p>
                    <div className="tc-qty-stepper tc-qty-stepper--sm">
                      <button onClick={() => updateQty(product.id, qty - 1)} aria-label="Decrease quantity">−</button>
                      <span>{qty}</span>
                      <button
                        onClick={() => updateQty(product.id, qty + 1)}
                        disabled={qty >= product.stock}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="tc-line__end">
                    <p className="tc-line__subtotal">{formatINR(product.price * qty)}</p>
                    <button className="tc-line__remove" onClick={() => removeFromCart(product.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="tc-drawer__summary">
              {savings > 0 && (
                <div className="tc-summary-row tc-summary-row--savings">
                  <span>You save</span>
                  <span>{formatINR(savings)}</span>
                </div>
              )}
              <div className="tc-summary-row tc-summary-row--total">
                <span>Total</span>
                <span>{formatINR(totalPrice)}</span>
              </div>
              <button className="btn tc-btn tc-btn--primary w-100" onClick={onCheckout}>
                Proceed to checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
