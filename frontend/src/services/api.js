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
  getBillsPaginated: async (params = {}) => {
    const auth = getStoredAuth();
    const headers = {
      'Content-Type': 'application/json',
      ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    };
    const fetchBillsJson = async (queryParams) => {
      const qs = new URLSearchParams(queryParams).toString();
      const response = await fetch(`${API_BASE}/bills${qs ? `?${qs}` : ''}`, {
        headers,
      });
      const payload = await response.json().catch(() => ({}));
      if (response.status === 401) {
        clearStoredAuth();
        window.dispatchEvent(new Event('inkaran-auth-expired'));
      }
      if (!response.ok || payload.success === false) {
        throw new Error(payload.message || `Request failed with status ${response.status}`);
      }
      return payload;
    };

    const page = Math.max(parseInt(params.page, 10) || 1, 1);
    const limit = Math.max(parseInt(params.limit, 10) || 15, 1);
    const payload = await fetchBillsJson({ ...params, page, limit });

    // Server supports pagination
    if (payload.pagination) {
      return {
        data: Array.isArray(payload.data) ? payload.data : [],
        pagination: payload.pagination,
      };
    }

    // Fallback if running backend hasn't been restarted with `page` support yet
    const { page: _ignoredPage, ...filterParams } = params;
    const allPayload = await fetchBillsJson({ ...filterParams, limit: 500 });
    const allBills = Array.isArray(allPayload.data) ? allPayload.data : [];
    const total = allBills.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      data: allBills.slice(start, start + limit),
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    };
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
