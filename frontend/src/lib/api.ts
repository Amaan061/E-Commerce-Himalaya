import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export default API;

// ── Typed helpers ────────────────────────────────────────────────────────────
export const booksAPI = {
  list: (params?: Record<string, unknown>) => API.get('/books', { params }),
  get: (id: string) => API.get(`/books/${id}`),
  featured: () => API.get('/books/featured'),
  genres: () => API.get('/books/genres'),
  suggest: (q: string) => API.get('/books/suggest', { params: { q } }),
  reviews: (id: string, params?: Record<string, unknown>) => API.get(`/books/${id}/reviews`, { params }),
  addReview: (id: string, data: unknown) => API.post(`/books/${id}/reviews`, data),
  likeReview: (bookId: string, reviewId: string) => API.post(`/books/${bookId}/reviews/${reviewId}/like`, {}),
  alsoBought: (id: string) => API.get(`/books/${id}/also-bought`),
};

export const authAPI = {
  login: (data: unknown) => API.post('/auth/login', data),
  register: (data: unknown) => API.post('/auth/register', data),
  me: () => API.get('/auth/me'),
  updateProfile: (data: unknown) => API.put('/auth/profile', data),
  changePassword: (data: unknown) => API.put('/auth/change-password', data),
};

export const ordersAPI = {
  create: (data: unknown) => API.post('/orders', data),
  list: () => API.get('/orders'),
  get: (id: string) => API.get(`/orders/${id}`),
  track: (orderNumber: string) => API.get(`/orders/track/${orderNumber}`),
};

export const paymentAPI = {
  createOrder: (data: unknown) => API.post('/payment/create-order', data),
  verify: (data: unknown) => API.post('/payment/verify', data),
  validateCoupon: (code: string, cartTotal: number) =>
    API.post('/payment/validate-coupon', { code, cartTotal }),
};

export const usersAPI = {
  addresses: () => API.get('/users/addresses'),
  addAddress: (data: unknown) => API.post('/users/addresses', data),
  updateAddress: (id: string, data: unknown) => API.put(`/users/addresses/${id}`, data),
  deleteAddress: (id: string) => API.delete(`/users/addresses/${id}`),
  wishlist: () => API.get('/users/wishlist'),
  recommendations: () => API.get('/users/recommendations'),
  addToWishlist: (bookId: string) => API.post(`/users/wishlist/${bookId}`, {}),
  removeFromWishlist: (bookId: string) => API.delete(`/users/wishlist/${bookId}`),
};

export const adminAPI = {
  dashboard: () => API.get('/admin/dashboard'),
  books: {
    list: (params?: Record<string, unknown>) => API.get('/admin/books', { params }),
    create: (data: unknown) => API.post('/admin/books', data),
    update: (id: string, data: unknown) => API.put(`/admin/books/${id}`, data),
    delete: (id: string) => API.delete(`/admin/books/${id}`),
  },
  orders: {
    list: (params?: Record<string, unknown>) => API.get('/admin/orders', { params }),
    get: (id: string) => API.get(`/admin/orders/${id}`),
    updateStatus: (id: string, data: unknown) => API.put(`/admin/orders/${id}/status`, data),
  },
  inventory: {
    list: () => API.get('/admin/inventory'),
    update: (bookId: string, data: unknown) => API.put(`/admin/inventory/${bookId}`, data),
  },
  customers: {
    list: (params?: Record<string, unknown>) => API.get('/admin/customers', { params }),
    get: (id: string) => API.get(`/admin/customers/${id}`),
  },
};
