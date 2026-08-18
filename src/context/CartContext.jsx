import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products as fallbackProducts } from '../data/products';
import { apiFetch } from '../utils/api';

const CartContext = createContext(null);
const CART_KEY = 'trendcart_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  });
  const [products, setProducts] = useState(fallbackProducts);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    apiFetch('/api/products')
      .then((data) => setProducts(data.products || []))
      .catch((err) => console.error('Could not load cart products from backend:', err));
  }, []);

  const productMap = useMemo(() => {
    const map = {};
    products.forEach((p) => { map[p.id] = p; });
    return map;
  }, [products]);

  const addToCart = (productId, qty = 1) => {
    const product = productMap[productId];
    if (!product || product.stock <= 0) return;
    setItems((prev) => {
      const current = prev[productId] || 0;
      return { ...prev, [productId]: Math.min(current + qty, product.stock) };
    });
  };

  const updateQty = (productId, qty) => {
    const product = productMap[productId];
    if (!product) return;
    setItems((prev) => {
      if (qty <= 0) {
        const { [productId]: _drop, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: Math.min(qty, product.stock) };
    });
  };

  const removeFromCart = (productId) => setItems((prev) => {
    const { [productId]: _drop, ...rest } = prev;
    return rest;
  });

  const clearCart = () => setItems({});

  const cartLines = useMemo(() => Object.entries(items)
    .map(([id, qty]) => ({ product: productMap[id], qty }))
    .filter((line) => line.product), [items, productMap]);

  const totalItems = cartLines.reduce((sum, l) => sum + l.qty, 0);
  const totalPrice = cartLines.reduce((sum, l) => sum + l.qty * l.product.price, 0);
  const totalMrp = cartLines.reduce((sum, l) => sum + l.qty * (l.product.mrp || l.product.price), 0);

  return (
    <CartContext.Provider value={{ cartLines, totalItems, totalPrice, totalMrp, addToCart, updateQty, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);
