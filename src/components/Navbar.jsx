import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ onOpenLogin, onOpenCart, onOpenAccount }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [open]);
  const { user, isLoggedIn, logout } = useAuth();
  const { totalItems } = useCart();

  const links = [
    { href: '#shop', label: 'Shop' },
    { href: '#deals', label: 'Deals' },
    { href: '#about', label: 'About' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <header ref={navRef} className="tc-nav">
      <div className="container tc-nav__inner">
        <a href="#top" className="tc-nav__brand">
          Trend<span>Cart</span>
        </a>

        <nav className={`tc-nav__links ${open ? 'tc-nav__links--open' : ''}`}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <div className="tc-nav__mobile-actions d-lg-none">
            {isLoggedIn ? (
              <button className="btn tc-btn tc-btn--outline w-100" onClick={() => { setOpen(false); onOpenAccount(); }}>
                My Account ({user.name || user.identifier})
              </button>
            ) : (
              <button className="btn tc-btn tc-btn--outline w-100" onClick={() => { setOpen(false); onOpenLogin(); }}>
                Login
              </button>
            )}
          </div>
        </nav>

        <div className="tc-nav__actions">
          {isLoggedIn ? (
            <button className="tc-nav__icon-btn d-none d-lg-inline-flex" onClick={() => { setOpen(false); onOpenAccount(); }} title="My Account">
              👤 <span className="tc-nav__user">{user.name || user.identifier}</span>
            </button>
          ) : (
            <button className="tc-nav__icon-btn d-none d-lg-inline-flex" onClick={() => { setOpen(false); onOpenLogin(); }}>
              👤 Login
            </button>
          )}

          <button className="tc-nav__icon-btn tc-nav__cart-btn" onClick={() => { setOpen(false); onOpenCart(); }}>
            🛒
            {totalItems > 0 && <span className="tc-nav__badge">{totalItems}</span>}
          </button>

          <button
            className="tc-nav__burger d-lg-none"
            aria-label="Toggle menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
