const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

// Initialize database file if not exists
function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [],
      products: [],
      cart: [],
      orders: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return { users: [], products: [], cart: [], orders: [] };
  }
}

// Write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing database:', error);
    return false;
  }
}

// Database operations
const db = {
  // Users
  getUsers: () => readDB().users,
  addUser: (user) => {
    const data = readDB();
    data.users.push(user);
    writeDB(data);
    return user;
  },
  findUser: (query) => {
    const users = readDB().users;
    return users.find(u => {
      if (query.id) return u.id === query.id;
      if (query.email) return u.email === query.email;
      return false;
    });
  },
  updateUser: (id, updates) => {
    const data = readDB();
    const index = data.users.findIndex(u => u.id === id);
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updates };
      writeDB(data);
      return data.users[index];
    }
    return null;
  },

  // Products
  getProducts: () => readDB().products,
  addProduct: (product) => {
    const data = readDB();
    data.products.push(product);
    writeDB(data);
    return product;
  },
  findProduct: (id) => {
    const products = readDB().products;
    return products.find(p => p.id === id);
  },
  updateProduct: (id, updates) => {
    const data = readDB();
    const index = data.products.findIndex(p => p.id === id);
    if (index !== -1) {
      data.products[index] = { ...data.products[index], ...updates };
      writeDB(data);
      return data.products[index];
    }
    return null;
  },
  deleteProduct: (id) => {
    const data = readDB();
    const index = data.products.findIndex(p => p.id === id);
    if (index !== -1) {
      data.products.splice(index, 1);
      writeDB(data);
      return true;
    }
    return false;
  },

  // Cart
  getCart: (userId) => {
    const cart = readDB().cart;
    return cart.filter(c => c.userId === userId);
  },
  addToCart: (item) => {
    const data = readDB();
    const existing = data.cart.find(c => c.userId === item.userId && c.productId === item.productId);
    if (existing) {
      existing.quantity += item.quantity || 1;
    } else {
      data.cart.push(item);
    }
    writeDB(data);
    return item;
  },
  updateCartItem: (userId, productId, quantity) => {
    const data = readDB();
    const item = data.cart.find(c => c.userId === userId && c.productId === productId);
    if (item) {
      if (quantity <= 0) {
        data.cart = data.cart.filter(c => !(c.userId === userId && c.productId === productId));
      } else {
        item.quantity = quantity;
      }
      writeDB(data);
      return true;
    }
    return false;
  },
  removeFromCart: (userId, productId) => {
    const data = readDB();
    data.cart = data.cart.filter(c => !(c.userId === userId && c.productId === productId));
    writeDB(data);
    return true;
  },
  clearCart: (userId) => {
    const data = readDB();
    data.cart = data.cart.filter(c => c.userId !== userId);
    writeDB(data);
    return true;
  },

  // Orders
  getOrders: (userId) => {
    const orders = readDB().orders;
    return userId ? orders.filter(o => o.userId === userId) : orders;
  },
  addOrder: (order) => {
    const data = readDB();
    data.orders.push(order);
    writeDB(data);
    return order;
  }
};

// Initialize on load
initDB();

module.exports = db;
