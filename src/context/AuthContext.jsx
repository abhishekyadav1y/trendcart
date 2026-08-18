import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const AuthContext = createContext(null);
const USER_KEY = 'trendcart_user';
const TOKEN_KEY = 'trendcart_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) || ''
  );

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  const login = (loginUser, loginToken) => {
    const safeUser = loginUser || null;
    const safeToken = loginToken || '';

    if (safeUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
    }

    if (safeToken) {
      localStorage.setItem(TOKEN_KEY, safeToken);
    }

    setUser(safeUser);
    setToken(safeToken);
  };

  const logout = () => {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setToken('');
  };

  const authHeaders = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  // Create order with complete delivery details
  const createOrder = (items, deliveryDetails) =>
    apiFetch('/api/orders', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        items,
        address: deliveryDetails.address,
        landmark: deliveryDetails.landmark,
        city: deliveryDetails.city,
        state: deliveryDetails.state,
        pincode: deliveryDetails.pincode,
        alternateNumber: deliveryDetails.alternateNumber || null,
      }),
    });

  const createRazorpayOrder = (orderId) =>
    apiFetch('/api/payments/razorpay/order', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ orderId }),
    });

  const getOrders = () =>
    apiFetch('/api/orders', {
      headers: authHeaders,
    });

  const verifyRazorpayPayment = (payload) =>
    apiFetch('/api/payments/razorpay/verify', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(payload),
    });

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoggedIn: !!user && !!token,
        createOrder,
        createRazorpayOrder,
        getOrders,
        verifyRazorpayPayment,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);