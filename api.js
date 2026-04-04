// Simple API Client
const API = 'http://localhost:3000/api';

// Helper functions
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const removeToken = () => localStorage.removeItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
const setUser = (user) => localStorage.setItem('user', JSON.stringify(user));
const removeUser = () => localStorage.removeItem('user');

// API call helper
async function call(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const response = await fetch(`${API}${endpoint}`, { ...options, headers });
  const data = await response.json();
  
  if (!response.ok) throw new Error(data.error || 'Error');
  return data;
}

// Auth API
async function register(name, email, password, userType) {
  try {
    const data = await call('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, userType })
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function login(email, password) {
  try {
    const data = await call('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    setToken(data.token);
    setUser(data.user);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function logout() {
  try {
    await call('/auth/logout', { method: 'POST' });
  } catch (error) {
    console.error('Logout error:', error);
  }
  removeToken();
  removeUser();
  return { success: true };
}

async function getCurrentUser() {
  const cached = getUser();
  if (cached) return cached;
  
  try {
    const user = await call('/auth/me');
    setUser(user);
    return user;
  } catch (error) {
    removeToken();
    removeUser();
    return null;
  }
}

const isLoggedIn = () => !!getToken();

// Product API
const getProducts = async () => {
  try {
    return await call('/products');
  } catch (error) {
    return [];
  }
};

const getProduct = async (id) => {
  try {
    return await call(`/products/${id}`);
  } catch (error) {
    return null;
  }
};

const addProduct = async (product) => {
  try {
    const data = await call('/products', {
      method: 'POST',
      body: JSON.stringify(product)
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const updateProduct = async (id, product) => {
  try {
    const data = await call(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product)
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const removeProduct = async (id) => {
  try {
    await call(`/products/${id}`, { method: 'DELETE' });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const getMyProducts = async () => {
  try {
    return await call('/products/seller/me');
  } catch (error) {
    return [];
  }
};

// Cart API
const getCart = async () => {
  try {
    return await call('/cart');
  } catch (error) {
    return [];
  }
};

const addToCart = async (productId) => {
  try {
    await call('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });
    await updateCartCount();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const updateCartQuantity = async (productId, quantity) => {
  try {
    await call(`/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
    await updateCartCount();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const removeFromCart = async (productId) => {
  try {
    await call(`/cart/${productId}`, { method: 'DELETE' });
    await updateCartCount();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const clearCart = async () => {
  try {
    await call('/cart', { method: 'DELETE' });
    await updateCartCount();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Stats API
const getStats = async () => {
  try {
    return await call('/stats');
  } catch (error) {
    return { totalProducts: 0, totalSellers: 0, totalUsers: 0 };
  }
};

// Update cart count in UI
async function updateCartCount() {
  const cartCount = document.getElementById('cartCount');
  if (!cartCount) return;
  
  if (!isLoggedIn()) {
    cartCount.textContent = '0';
    return;
  }
  
  try {
    const cart = await getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
  } catch (error) {
    cartCount.textContent = '0';
  }
}

// Global logout handler
window.doLogout = async function() {
  await logout();
  window.location.href = '/';
};

console.log('✅ API loaded');
