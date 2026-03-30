import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Attach admin token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('arbor_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

export default api;

// ── Products ──────────────────────────────
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (identifier) => api.get(`/products/${identifier}`),
  create: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
};

// ── Orders ────────────────────────────────
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  createPending: (data) => api.post('/orders/pending', data),
  track: (params) => api.get('/orders/track', { params }),
  getOne: (id) => api.get(`/orders/${id}`),
};

// ── Payment ───────────────────────────────
export const paymentAPI = {
  initialize: (data) => api.post('/payment/initialize', data),
  verify: (reference) => api.get(`/payment/verify/${reference}`),
};

// ── Delivery ──────────────────────────────
export const deliveryAPI = {
  getFees: () => api.get('/delivery-fees'),
};

// ── Admin ─────────────────────────────────
export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  seed: () => api.post('/admin/seed'),
  dashboard: () => api.get('/admin/dashboard'),
  // Orders
  getOrders: (params) => api.get('/admin/orders', { params }),
  getOrder: (id) => api.get(`/admin/orders/${id}`),
  updateStatus: (id, data) => api.put(`/admin/orders/${id}/status`, data),
  // Products (reuse productsAPI with auth header auto-attached)
  // Customers
  getCustomers: () => api.get('/admin/customers'),
  getCustomerOrders: (email) => api.get(`/admin/customers/${encodeURIComponent(email)}/orders`),
  // Settings
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
};

// ── Site ──────────────────────────────────
export const siteAPI = {
  submitContact: (data) => api.post('/contact', data),
};
