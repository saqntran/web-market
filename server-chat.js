const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'neobrutal-secret-2024';
const DB_FILE = path.join(__dirname, 'database.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(__dirname));

// Database functions
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = { 
        users: [], 
        products: [], 
        cart: [], 
        orders: [], 
        conversations: [], 
        messages: [] 
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Ensure arrays exist
    if (!data.conversations) data.conversations = [];
    if (!data.messages) data.messages = [];
    if (!data.cart) data.cart = [];
    if (!data.orders) data.orders = [];
    return data;
  } catch (error) {
    console.error('Database error:', error);
    return { users: [], products: [], cart: [], orders: [], conversations: [], messages: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Auth middleware
const auth = (req, res, next) => {
  const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, userType } = req.body;
  const db = readDB();
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email đã tồn tại' });
  }
  
  const user = {
    id: Date.now().toString(),
    name,
    email,
    password: await bcrypt.hash(password, 10),
    userType,
    createdAt: new Date().toISOString()
  };
  
  db.users.push(user);
  writeDB(db);
  
  res.json({ 
    success: true, 
    user: { id: user.id, name: user.name, email: user.email, userType: user.userType }
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  
  const user = db.users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ error: 'Email hoặc mật khẩu không đúng' });
  }
  
  const token = jwt.sign(
    { id: user.id, email: user.email, userType: user.userType, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, userType: user.userType }
  });
});

app.get('/api/auth/me', auth, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  res.json({ id: user.id, name: user.name, email: user.email, userType: user.userType });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

// ============ PRODUCT ROUTES ============

app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.get('/api/products/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/products', auth, (req, res) => {
  if (req.user.userType !== 'seller') {
    return res.status(403).json({ error: 'Only sellers can add products' });
  }
  
  const db = readDB();
  const product = {
    id: Date.now().toString(),
    ...req.body,
    sellerId: req.user.id,
    sellerEmail: req.user.email,
    createdAt: new Date().toISOString()
  };
  
  db.products.push(product);
  writeDB(db);
  res.json({ success: true, product });
});

app.put('/api/products/:id', auth, (req, res) => {
  const db = readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  if (db.products[index].sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  db.products[index] = { ...db.products[index], ...req.body, updatedAt: new Date().toISOString() };
  writeDB(db);
  res.json({ success: true, product: db.products[index] });
});

app.delete('/api/products/:id', auth, (req, res) => {
  const db = readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  if (db.products[index].sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  db.products.splice(index, 1);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/products/seller/me', auth, (req, res) => {
  const db = readDB();
  const products = db.products.filter(p => p.sellerId === req.user.id);
  res.json(products);
});

// ============ CART ROUTES ============

app.get('/api/cart', auth, (req, res) => {
  const db = readDB();
  const cart = db.cart.filter(c => c.userId === req.user.id).map(item => {
    const product = db.products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);
  res.json(cart);
});

app.post('/api/cart', auth, (req, res) => {
  const db = readDB();
  const { productId } = req.body;
  
  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.sellerId === req.user.id) {
    return res.status(400).json({ error: 'Không thể mua sản phẩm của chính mình' });
  }
  
  const existing = db.cart.find(c => c.userId === req.user.id && c.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    db.cart.push({
      id: Date.now().toString(),
      userId: req.user.id,
      productId,
      quantity: 1,
      createdAt: new Date().toISOString()
    });
  }
  
  writeDB(db);
  res.json({ success: true });
});

app.put('/api/cart/:productId', auth, (req, res) => {
  const db = readDB();
  const { quantity } = req.body;
  const item = db.cart.find(c => c.userId === req.user.id && c.productId === req.params.productId);
  
  if (!item) return res.status(404).json({ error: 'Item not found' });
  
  if (quantity <= 0) {
    db.cart = db.cart.filter(c => !(c.userId === req.user.id && c.productId === req.params.productId));
  } else {
    item.quantity = quantity;
  }
  
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/cart/:productId', auth, (req, res) => {
  const db = readDB();
  db.cart = db.cart.filter(c => !(c.userId === req.user.id && c.productId === req.params.productId));
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/cart', auth, (req, res) => {
  const db = readDB();
  db.cart = db.cart.filter(c => c.userId !== req.user.id);
  writeDB(db);
  res.json({ success: true });
});

// ============ CHAT ROUTES ============

// Get or create conversation
app.post('/api/chat/conversation', auth, (req, res) => {
  const db = readDB();
  const { sellerId, productId } = req.body;
  
  // Find existing conversation
  let conversation = db.conversations.find(c => 
    c.buyerId === req.user.id && 
    c.sellerId === sellerId && 
    c.productId === productId
  );
  
  if (!conversation) {
    conversation = {
      id: Date.now().toString(),
      buyerId: req.user.id,
      sellerId,
      productId,
      createdAt: new Date().toISOString()
    };
    db.conversations.push(conversation);
    writeDB(db);
  }
  
  // Get conversation details
  const buyer = db.users.find(u => u.id === conversation.buyerId);
  const seller = db.users.find(u => u.id === conversation.sellerId);
  const product = db.products.find(p => p.id === conversation.productId);
  
  res.json({
    success: true,
    conversation: {
      ...conversation,
      buyer: buyer ? { id: buyer.id, name: buyer.name } : null,
      seller: seller ? { id: seller.id, name: seller.name } : null,
      product: product ? { id: product.id, name: product.name, price: product.price, image: product.image } : null
    }
  });
});

// Get user's conversations
app.get('/api/chat/conversations', auth, (req, res) => {
  const db = readDB();
  
  const conversations = db.conversations
    .filter(c => c.buyerId === req.user.id || c.sellerId === req.user.id)
    .map(conv => {
      const otherUserId = conv.buyerId === req.user.id ? conv.sellerId : conv.buyerId;
      const otherUser = db.users.find(u => u.id === otherUserId);
      const product = db.products.find(p => p.id === conv.productId);
      
      const messages = db.messages.filter(m => m.conversationId === conv.id);
      const lastMessage = messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
      const unreadCount = messages.filter(m => m.receiverId === req.user.id && !m.read).length;
      
      return {
        ...conv,
        otherUser: otherUser ? { id: otherUser.id, name: otherUser.name } : null,
        product: product ? { id: product.id, name: product.name, image: product.image, price: product.price } : null,
        lastMessage: lastMessage || null,
        unreadCount
      };
    })
    .sort((a, b) => {
      const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt) : new Date(a.createdAt);
      const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt) : new Date(b.createdAt);
      return bTime - aTime;
    });
  
  res.json(conversations);
});

// Get messages for a conversation
app.get('/api/chat/messages/:conversationId', auth, (req, res) => {
  const db = readDB();
  const conversation = db.conversations.find(c => c.id === req.params.conversationId);
  
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  if (conversation.buyerId !== req.user.id && conversation.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  const messages = db.messages
    .filter(m => m.conversationId === req.params.conversationId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  
  res.json(messages);
});

// Send message
app.post('/api/chat/message', auth, (req, res) => {
  const db = readDB();
  const { conversationId, content } = req.body;
  
  const conversation = db.conversations.find(c => c.id === conversationId);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  if (conversation.buyerId !== req.user.id && conversation.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  
  const receiverId = conversation.buyerId === req.user.id ? conversation.sellerId : conversation.buyerId;
  
  const message = {
    id: Date.now().toString(),
    conversationId,
    senderId: req.user.id,
    senderName: req.user.name,
    receiverId,
    content,
    read: false,
    createdAt: new Date().toISOString()
  };
  
  db.messages.push(message);
  writeDB(db);
  
  res.json({ success: true, message });
});

// Mark messages as read
app.put('/api/chat/read/:conversationId', auth, (req, res) => {
  const db = readDB();
  
  db.messages
    .filter(m => m.conversationId === req.params.conversationId && m.receiverId === req.user.id)
    .forEach(m => m.read = true);
  
  writeDB(db);
  res.json({ success: true });
});

// ============ STATS ============

app.get('/api/stats', (req, res) => {
  const db = readDB();
  res.json({
    totalProducts: db.products.length,
    totalSellers: new Set(db.products.map(p => p.sellerId)).size,
    totalUsers: db.users.length
  });
});

// ============ HTML ROUTES ============

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'register.html')));
app.get('/seller-dashboard', (req, res) => res.sendFile(path.join(__dirname, 'seller-dashboard.html')));
app.get('/cart', (req, res) => res.sendFile(path.join(__dirname, 'cart.html')));
app.get('/chat', (req, res) => res.sendFile(path.join(__dirname, 'chat-new.html')));

// Error handlers
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║   💬 CHAT SERVER RUNNING                     ║
║   📍 http://localhost:${PORT}                    ║
║   💾 Database: database.json                 ║
╚═══════════════════════════════════════════════╝
  `);
});
