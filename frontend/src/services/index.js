import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
};

export const productService = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const inventoryService = {
  getAll: () => api.get('/inventory'),
  getById: (id) => api.get(`/inventory/${id}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  reserve: (id, quantity) => api.post(`/inventory/${id}/reserve`, { quantity }),
  release: (id, quantity) => api.post(`/inventory/${id}/release`, { quantity }),
  increase: (id, quantity) => api.post(`/inventory/${id}/increase`, { quantity }),
  decrease: (id, quantity) => api.post(`/inventory/${id}/decrease`, { quantity }),
};

export const stockLedgerService = {
  getAll: (params) => api.get('/stock-ledger', { params }),
  getByProduct: (productId) => api.get(`/stock-ledger/product/${productId}`),
};
