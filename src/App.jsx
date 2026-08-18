import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DealsStrip from './components/DealsStrip';
import ProductGrid from './components/ProductGrid';
import About from './components/About';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LoginModal from './components/LoginModal';
import CheckoutModal from './components/CheckoutModal';
import AccountModal from './components/AccountModal';
import AdminPanel from './components/AdminPanel';

function Shell() {
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const { isLoggedIn } = useAuth();

  const handleCheckout = () => {
    if (!isLoggedIn) {
      setCartOpen(false);
      setPendingCheckout(true);
      setLoginOpen(true);
      return;
    }
    setCheckoutOpen(true);
  };

  const handleLoginSuccess = () => {
    if (pendingCheckout) {
      setPendingCheckout(false);
      setCheckoutOpen(true);
    }
  };

  return (
    <>
      <Navbar onOpenLogin={() => setLoginOpen(true)} onOpenCart={() => setCartOpen(true)} onOpenAccount={() => setAccountOpen(true)} />
      <main>
        <Hero />
        <DealsStrip />
        <ProductGrid />
        <About />
      </main>
      <Footer />

      <CartDrawer show={cartOpen} onClose={() => setCartOpen(false)} onCheckout={handleCheckout} />
      <LoginModal
        show={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />
      <CheckoutModal show={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <AccountModal show={accountOpen} onClose={() => setAccountOpen(false)} />
    </>
  );
}

export default function App() {
  if (window.location.pathname.startsWith('/admin')) return <AdminPanel />;
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
