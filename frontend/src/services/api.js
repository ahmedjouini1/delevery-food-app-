// src/services/api.js

import axios from 'axios';

const API_URL = '/api'; // Using a relative path for proxy

// Auth endpoints
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Admin dashboard and analytics
export const getAdminDashboard = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getSalesAnalytics = async (period = 'week') => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/admin/analytics/sales`, {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { period },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getProductAnalytics = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/admin/analytics/products`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Cart endpoints (backend)
export const getCart = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const clearCart = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.delete(`${API_URL}/cart/clear`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const addCartItem = async ({ productId, quantity = 1, specialInstructions = '' }) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(`${API_URL}/cart/add`, { productId, quantity, specialInstructions }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const updateOrderStatus = async (orderId, { status, note }) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/orders/${orderId}/status`, { status, note }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const cancelOrder = async (orderId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/orders/${orderId}/cancel`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, credentials);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Google auth (login or register)
export const googleAuth = async (credential) => {
  try {
    const response = await axios.post(`${API_URL}/auth/google`, { credential });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Auth - current user and profile
export const getCurrentUser = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const updateProfile = async (profileData) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/auth/profile`, profileData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/auth/password`, { currentPassword, newPassword }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Profile avatar upload
export const uploadAvatar = async (file) => {
  const token = localStorage.getItem('token');
  const formData = new FormData();
  formData.append('avatar', file);
  try {
    const response = await axios.put(`${API_URL}/auth/avatar`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// User management endpoints
export const fetchUsers = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const updateUser = async (userId, updatedData) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/users/${userId}`, updatedData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const deleteUser = async (userId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.delete(`${API_URL}/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Admin - Users management
export const fetchAdminUsers = async ({ page = 1, limit = 10, search, role, isActive } = {}) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/admin/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      params: {
        page,
        limit,
        ...(search ? { search } : {}),
        ...(role ? { role } : {}),
        ...(typeof isActive !== 'undefined' ? { isActive } : {}),
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const updateUserStatus = async (userId, isActive) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(
      `${API_URL}/admin/users/${userId}/status`,
      { isActive },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Admin - Create user (default role can be 'delivery')
export const createAdminUser = async ({ name, email, password, phone, role }) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(
      `${API_URL}/admin/users`,
      { name, email, password, phone, role },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Product endpoints
export const fetchProducts = async () => {
  try {
    const response = await axios.get(`${API_URL}/products`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Product management endpoints
export const getProducts = async () => {
  try {
    const response = await axios.get(`${API_URL}/products`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const createProduct = async (productData) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(`${API_URL}/products`, productData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const updateProduct = async (productId, productData) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.put(`${API_URL}/products/${productId}`, productData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const deleteProduct = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.delete(`${API_URL}/products/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Order endpoints
export const createOrder = async (orderData) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(`${API_URL}/orders`, orderData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const fetchOrders = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/orders`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getAdminOrders = async ({ status, page = 1, limit = 20, fromDate, toDate } = {}) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/orders/admin/all`, {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { page, limit, ...(status ? { status } : {}), ...(fromDate ? { fromDate } : {}), ...(toDate ? { toDate } : {}) },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Contact endpoints
export const sendContactMessage = async (contactData) => {
  try {
    const response = await axios.post(`${API_URL}/contact`, contactData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const fetchContacts = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/contact`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Feedback endpoints
export const submitFeedback = async (feedbackData) => {
  try {
    const response = await axios.post(`${API_URL}/feedback`, feedbackData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getLatestFeedbacks = async (limit = 3) => {
  try {
    const response = await axios.get(`${API_URL}/feedback/latest?limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Favorites endpoints
export const addToFavorites = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(`${API_URL}/favorites`, 
      { productId },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const removeFromFavorites = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.delete(`${API_URL}/favorites/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getFavorites = async () => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/favorites`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const checkFavoriteStatus = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/favorites/check/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

// Ratings endpoints
export const addRating = async (productId, rating, review = '') => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.post(`${API_URL}/ratings`, 
      { productId, rating, review },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getProductRatings = async (productId) => {
  try {
    const response = await axios.get(`${API_URL}/ratings/product/${productId}`);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const getUserRating = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.get(`${API_URL}/ratings/user/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};

export const deleteRating = async (productId) => {
  const token = localStorage.getItem('token');
  try {
    const response = await axios.delete(`${API_URL}/ratings/${productId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { message: 'Network Error' };
  }
};
