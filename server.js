const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const http = require('http');
const socketIO = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'neobrutal-secret-2024';
const DB_FILE = path.join(__dirname, 'database.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(__dirname));

// Simple database functions
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = { users: [], products: [], cart: [], orders: [], messages: [], conversations: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    // Ensure all required arrays exist
    if (!data.messages) data.messages = [];
    if (!data.conversations) data.conversations = [];
    if (!data.cart) data.cart = [];
    if (!data.orders) data.orders = [];
    return data;
  } catch (error) {
    console.error('Database read error:', error);
    return { users: [], products: [], cart: [], orders: [], messages: [], conversations: [] };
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
    { id: user.id, email: user.email, userType: user.userType },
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

// Get conversations
app.get('/api/conversations', auth, (req, res) => {
  const db = readDB();
  const conversations = db.conversations.filter(c => 
    c.buyerId === req.user.id || c.sellerId === req.user.id
  ).map(conv => {
    const otherUserId = conv.buyerId === req.user.id ? conv.sellerId : conv.buyerId;
    const otherUser = db.users.find(u => u.id === otherUserId);
    const product = db.products.find(p => p.id === conv.productId);
    const lastMessage = db.messages
      .filter(m => m.conversationId === conv.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    
    return {
      ...conv,
      otherUser: otherUser ? { id: otherUser.id, name: otherUser.name, email: otherUser.email } : null,
      product: product ? { id: product.id, name: product.name, image: product.image } : null,
      lastMessage: lastMessage || null,
      unreadCount: db.messages.filter(m => 
        m.conversationId === conv.id && 
        m.receiverId === req.user.id && 
        !m.read
      ).length
    };
  });
  
  res.json(conversations);
});

// Get or create conversation
app.post('/api/conversations', auth, (req, res) => {
  const db = readDB();
  const { sellerId, productId } = req.body;
  
  // Check if conversation exists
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
  
  res.json({ success: true, conversation });
});

// Get messages
app.get('/api/messages/:conversationId', auth, (req, res) => {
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
app.post('/api/messages', auth, (req, res) => {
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
    receiverId,
    content,
    read: false,
    createdAt: new Date().toISOString()
  };
  
  db.messages.push(message);
  writeDB(db);
  
  // Emit to socket
  io.to(conversationId).emit('new_message', message);
  
  res.json({ success: true, message });
});

// Mark messages as read
app.put('/api/messages/:conversationId/read', auth, (req, res) => {
  const db = readDB();
  const messages = db.messages.filter(m => 
    m.conversationId === req.params.conversationId && 
    m.receiverId === req.user.id
  );
  
  messages.forEach(m => m.read = true);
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
app.get('/chat', (req, res) => res.sendFile(path.join(__dirname, 'chat.html')));
app.get('/chat-simple', (req, res) => res.sendFile(path.join(__dirname, 'chat-simple.html')));
app.get('/test-chat', (req, res) => res.sendFile(path.join(__dirname, 'test-chat.html')));
app.get('/chat/:userId', (req, res) => res.sendFile(path.join(__dirname, 'chat.html')));

// Error handlers
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// ============ SOCKET.IO ============

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Join conversation room
  socket.on('join_conversation', (conversationId) => {
    socket.join(conversationId);
    console.log(`User ${socket.id} joined conversation ${conversationId}`);
  });
  
  // Leave conversation room
  socket.on('leave_conversation', (conversationId) => {
    socket.leave(conversationId);
    console.log(`User ${socket.id} left conversation ${conversationId}`);
  });
  
  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(data.conversationId).emit('user_typing', data);
  });
  
  socket.on('stop_typing', (data) => {
    socket.to(data.conversationId).emit('user_stop_typing', data);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Start server
if (require.main === module) {
  console.log('🔧 Initializing server...');
  server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════╗
║   🚀 NEOBRUTAL MARKET - SIMPLE VERSION       ║
║   📍 http://localhost:${PORT}                    ║
║   💾 Database: database.json                 ║
╚═══════════════════════════════════════════════╝
  `);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${PORT} đang được sử dụng!`);
      console.error('💡 Chạy: npm run kill-port\n');
      process.exit(1);
    }
  });

  process.on('SIGINT', () => {
    console.log('\n🛑 Stopping server...');
    server.close(() => process.exit(0));
  });
} else {
  console.log('⚠️ server.js is being required as a module');
}
