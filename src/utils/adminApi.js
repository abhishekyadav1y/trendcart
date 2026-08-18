const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const KEY = 'trendcart_admin_token';
export const getAdminToken = () => localStorage.getItem(KEY) || '';
export const setAdminToken = (token) => token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY);
export async function adminFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(getAdminToken() ? { Authorization: `Bearer ${getAdminToken()}` } : {}), ...(options.headers || {}) },
  });
  let data = {}; try { data = await response.json(); } catch {}
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
