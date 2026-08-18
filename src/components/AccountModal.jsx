import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AccountModal({ show, onClose }) {
  const { user, getOrders, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!show || !user) return;
    let cancelled = false;
    setLoading(true); setError('');
    getOrders().then((data) => { if (!cancelled) setOrders(data.orders || []); })
      .catch((e) => { if (!cancelled) setError(e.message || 'Could not load orders.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [show, user]);
  if (!show || !user) return null;
  const displayName = user.name || user.identifier;
  return <div className="tc-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className="tc-modal tc-modal--wide tc-account" role="dialog" aria-modal="true">
      <button className="tc-modal__close" onClick={onClose} aria-label="Close">×</button>
      <div className="tc-account__hero"><div className="tc-account__avatar">{displayName.slice(0,1).toUpperCase()}</div><div><h2 className="tc-modal__title">My Account</h2><p className="tc-account__welcome">Welcome, {displayName}</p></div></div>
      <div className="tc-account__details"><div><span>Name</span><strong>{user.name || 'Customer'}</strong></div><div><span>Email / Login</span><strong>{user.identifier}</strong></div></div>
      <div className="tc-account__orders"><div className="tc-account__section-head"><h3>My Orders</h3><span>{orders.length} order{orders.length === 1 ? '' : 's'}</span></div>
        {loading ? <p className="tc-account__muted">Loading orders…</p> : error ? <p className="tc-form__error">{error}</p> : orders.length === 0 ? <p className="tc-account__muted">No orders yet. Your orders will appear here after checkout.</p> : <div className="tc-account__order-list">{orders.map(order => <article className="tc-account__order" key={order.id}><div><strong>{order.id}</strong><span>{new Date(order.createdAt).toLocaleDateString()}</span></div><div><span>{order.items?.length || 0} items</span><strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong></div><em>{String(order.status || 'pending').replaceAll('_',' ')}</em></article>)}</div>}
      </div>
      <button className="btn tc-btn tc-btn--outline tc-account__logout" onClick={() => { logout(); onClose(); }}>Logout</button>
    </section>
  </div>;
}
