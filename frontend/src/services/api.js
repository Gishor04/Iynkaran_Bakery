const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'inkaran_bakery_token';
const USER_KEY = 'inkaran_bakery_user';

export function getStoredAuth() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const userRaw = localStorage.getItem(USER_KEY);
    const user = userRaw ? JSON.parse(userRaw) : null;
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== '/auth/login') {
    clearStoredAuth();
    window.dispatchEvent(new Event('inkaran-auth-expired'));
  }
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }
  return payload.data;
}

export const api = {
  login: (username, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request('/auth/me'),
  health: () => fetch(`${API_BASE}/health`).then((r) => r.json()),

  getCategories: () => request('/products/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  createProduct: (body) =>
    request('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  parseProductImportFile: async (file) => {
    const auth = getStoredAuth();
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE}/products/import-parse`, {
      method: 'POST',
      headers: auth?.token ? { Authorization: `Bearer ${auth.token}` } : {},
      body: formData,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === false) {
      throw new Error(payload.message || 'Could not parse uploaded file.');
    }
    return payload.data;
  },
  bulkImportProducts: (products) =>
    request('/products/bulk', {
      method: 'POST',
      body: JSON.stringify({ products }),
    }),

  getBills: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bills${qs ? `?${qs}` : ''}`);
  },
  createBill: (body) =>
    request('/bills', { method: 'POST', body: JSON.stringify(body) }),

  getOverview: () => request('/analytics/overview'),
  getSalesByDate: (date) => request(`/analytics/by-date?date=${encodeURIComponent(date)}`),
  getDailySales: (date) => request(`/analytics/daily?date=${encodeURIComponent(date)}`),
  getMonthlySales: (year, month) =>
    request(`/analytics/monthly?year=${year}&month=${month}`),
  getYearlySales: (year) => request(`/analytics/yearly?year=${year}`),
};
