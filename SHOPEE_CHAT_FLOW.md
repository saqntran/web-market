# 🛍️ Shopee-Style Chat Flow - Đã Hoàn Thành

## 📱 Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  TRANG CHỦ (index.html)                                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  [Ảnh Sản Phẩm]                                      │  │
│  │  RTX 5090 GIGABYTE                                   │  │
│  │  50,000,000 VNĐ                                      │  │
│  │  ┌────────────────┐  ┌──────────────────┐           │  │
│  │  │ Thêm Vào Giỏ   │  │ Chat Người Bán   │ ← CLICK  │  │
│  │  └────────────────┘  └──────────────────┘           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ chatWithSeller(sellerId, productId)
                            │ → /chat/1775309298091?product=1775309504789
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  CHAT PAGE (chat.html)                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  HEADER: Chat với Sang (Người bán)                   │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │  PRODUCT CARD (giống Shopee):                        │  │
│  │  ┌────┐  RTX 5090 GIGABYTE                           │  │
│  │  │IMG │  50,000,000 VNĐ              [Xem SP]        │  │
│  │  └────┘                                               │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │  MESSAGES:                                            │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │ Xin chào! Tôi quan tâm đến sản phẩm "RTX      │  │  │
│  │  │ 5090 GIGABYTE". Bạn có thể cho tôi biết thêm  │  │  │
│  │  │ thông tin không?                    [AUTO-SENT]│  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  [Tin nhắn tiếp theo...]                             │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │  [Nhập tin nhắn...]                         [SEND]   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Technical Flow

### 1. User clicks "Chat Người Bán"

**File:** `index.html`
```javascript
function chatWithSeller(sellerId, productId) {
  if (!isLoggedIn()) {
    alert('Vui lòng đăng nhập để chat!');
    window.location.href = '/login';
    return;
  }
  // Redirect với seller ID và product ID
  window.location.href = `/chat/${sellerId}?product=${productId}`;
}
```

### 2. Chat page loads and detects URL parameters

**File:** `chat.html`
```javascript
// Check if opening specific conversation
const pathParts = window.location.pathname.split('/');
if (pathParts[1] === 'chat' && pathParts[2]) {
  const sellerId = pathParts[2];
  const productId = new URLSearchParams(window.location.search).get('product');
  if (productId) {
    await createAndOpenConversation(sellerId, productId);
  }
}
```

### 3. Create conversation (or get existing)

**File:** `chat.html`
```javascript
async function createAndOpenConversation(sellerId, productId) {
  // POST /api/conversations
  const response = await fetch('http://localhost:3000/api/conversations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({ sellerId, productId })
  });
  
  const data = await response.json();
  await loadConversations();
  await openConversation(data.conversation.id);
  await sendAutoGreeting(data.conversation.id, productId);
}
```

### 4. Backend creates/finds conversation

**File:** `server.js`
```javascript
app.post('/api/conversations', auth, (req, res) => {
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
```

### 5. Display product card

**File:** `chat.html`
```javascript
async function openConversation(conversationId) {
  // ... load conversation data ...
  
  // Show product card (like Shopee)
  if (currentConversation.product) {
    const productCard = document.getElementById('productCard');
    productCard.classList.remove('hidden');
    document.getElementById('productImage').src = currentConversation.product.image;
    document.getElementById('productName').textContent = currentConversation.product.name;
    
    // Get full product info for price
    const productResponse = await fetch(`http://localhost:3000/api/products/${currentConversation.productId}`);
    const product = await productResponse.json();
    document.getElementById('productPrice').textContent = parseInt(product.price).toLocaleString('vi-VN') + ' VNĐ';
    document.getElementById('productLink').href = `/?product=${product.id}`;
  }
}
```

### 6. Send auto-greeting message

**File:** `chat.html`
```javascript
async function sendAutoGreeting(conversationId, productId) {
  // Get product info
  const productResponse = await fetch(`http://localhost:3000/api/products/${productId}`);
  const product = await productResponse.json();
  
  const greetingMessage = `Xin chào! Tôi quan tâm đến sản phẩm "${product.name}". Bạn có thể cho tôi biết thêm thông tin không?`;
  
  // POST /api/messages
  await fetch('http://localhost:3000/api/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify({
      conversationId,
      content: greetingMessage
    })
  });
}
```

### 7. Real-time updates via Socket.IO

**File:** `server.js`
```javascript
// Send message
app.post('/api/messages', auth, (req, res) => {
  // ... save message to database ...
  
  // Emit to socket
  io.to(conversationId).emit('new_message', message);
  
  res.json({ success: true, message });
});
```

**File:** `chat.html`
```javascript
socket.on('new_message', (message) => {
  if (currentConversation && message.conversationId === currentConversation.id) {
    appendMessage(message);
    markAsRead(currentConversation.id);
  }
  loadConversations();
});
```

---

## 🎨 UI Components

### Product Card (Shopee-style)
```html
<div id="productCard" class="p-4 border-b-4 border-black bg-surface">
  <div class="flex gap-3 items-center">
    <img id="productImage" class="w-16 h-16 border-4 border-black object-cover" />
    <div class="flex-1">
      <h4 id="productName" class="font-bold text-sm line-clamp-2"></h4>
      <p id="productPrice" class="text-primary font-black text-lg mt-1"></p>
    </div>
    <a id="productLink" href="#" class="bg-black text-white px-3 py-2 border-2 border-black font-bold text-xs hover:bg-primary">
      Xem SP
    </a>
  </div>
</div>
```

### Chat Button on Product Card
```html
<button onclick="chatWithSeller('${product.sellerId}', '${product.id}')" 
        class="w-full bg-secondary text-white py-3 border-4 border-black font-headline font-bold uppercase text-sm">
  <span class="material-symbols-outlined text-sm">chat</span>
  <span class="ml-1">Chat Người Bán</span>
</button>
```

### Message Bubble
```html
<div class="flex ${isMine ? 'justify-end' : 'justify-start'}">
  <div class="message-bubble ${isMine ? 'bg-primary text-white' : 'bg-white'} 
              border-4 border-black p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
    <p class="font-medium">${message.content}</p>
    <p class="text-xs mt-1 opacity-70">${time}</p>
  </div>
</div>
```

---

## 📊 Data Flow

### Database Structure After Chat

```json
{
  "conversations": [
    {
      "id": "1733445678901",
      "buyerId": "1775308473175joealg9q7",
      "sellerId": "1775309298091",
      "productId": "1775309504789",
      "createdAt": "2026-04-04T14:00:00.000Z"
    }
  ],
  "messages": [
    {
      "id": "1733445678902",
      "conversationId": "1733445678901",
      "senderId": "1775308473175joealg9q7",
      "receiverId": "1775309298091",
      "content": "Xin chào! Tôi quan tâm đến sản phẩm \"RTX 5090 GIGABYTE\". Bạn có thể cho tôi biết thêm thông tin không?",
      "read": false,
      "createdAt": "2026-04-04T14:00:01.000Z"
    }
  ]
}
```

---

## ✨ Key Features

### 1. Instant Conversation Creation
- Click button → Immediately open chat
- No extra steps or confirmations
- Seamless UX like Shopee

### 2. Product Context
- Product card always visible
- Easy to reference what you're discussing
- Quick link back to product page

### 3. Auto-greeting
- Professional first message
- Includes product name
- Saves user time

### 4. Real-time Communication
- Socket.IO for instant updates
- Typing indicators
- No page refresh needed

### 5. Neobrutal Design
- Bold 4px borders
- No rounded corners
- Vibrant colors
- Strong shadows

---

## 🎯 User Experience

### Buyer Journey:
1. Browse products on homepage
2. See interesting product
3. Click "Chat Người Bán" button
4. **Instantly** in chat with seller
5. Product info visible at top
6. Auto-greeting already sent
7. Can ask more questions

### Seller Journey:
1. Receive notification (conversation list)
2. See product thumbnail in conversation
3. Click to open chat
4. See buyer's greeting message
5. See product card for context
6. Reply to buyer

---

## 🚀 Performance

- **Fast**: No page reloads
- **Efficient**: Reuses existing conversations
- **Real-time**: Socket.IO for instant updates
- **Lightweight**: Simple database structure
- **Scalable**: Can handle multiple conversations

---

## ✅ Completed Checklist

- [x] "Chat Người Bán" button on product cards
- [x] Auto-create conversation on click
- [x] Product card display in chat
- [x] Auto-send greeting message
- [x] Real-time messaging with Socket.IO
- [x] Typing indicators
- [x] Unread message count
- [x] Conversation list with product thumbnails
- [x] Mark messages as read
- [x] Neobrutal design throughout

---

**🎉 FEATURE COMPLETE!**

The Shopee-style chat is fully implemented and ready to use!
