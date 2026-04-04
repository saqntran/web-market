# 💬 Hướng dẫn Chat Feature

## 🐛 Vấn đề hiện tại

Server đang chạy multiple instances. Cần fix trước khi test chat.

## ✅ Cách fix

### Bước 1: Dừng tất cả processes
```bash
# Windows
taskkill /F /IM node.exe

# Linux/Mac
killall node
```

### Bước 2: Xóa node_modules và reinstall
```bash
rm -rf node_modules
npm install
```

### Bước 3: Chạy server (chỉ 1 lần)
```bash
node server.js
```

**QUAN TRỌNG**: Không dùng `npm start` hoặc `nodemon` khi test!

---

## 🧪 Test Chat

### Test 1: Kiểm tra Socket.IO
```
http://localhost:3000/test-chat.html
```
- Phải thấy "✅ Connected!"
- Socket ID phải hiển thị

### Test 2: Chat Simple (Debug)
```
http://localhost:3000/chat-simple
```
- Đăng nhập trước
- Xem debug log ở dưới cùng
- Kiểm tra conversations load được không

### Test 3: Chat Full
```
http://localhost:3000/chat
```
- UI đầy đủ
- Real-time messaging

---

## 📝 Cách sử dụng Chat

### Cho Người Mua:

1. **Vào trang sản phẩm** (http://localhost:3000)
2. **Click nút "Chat Người Bán"** trên sản phẩm
3. **Gửi tin nhắn** cho người bán

### Cho Người Bán:

1. **Vào trang Chat** (http://localhost:3000/chat)
2. **Xem tin nhắn** từ người mua
3. **Trả lời** tin nhắn

---

## 🔧 API Endpoints

### Conversations
```
GET  /api/conversations          - Lấy danh sách conversations
POST /api/conversations          - Tạo conversation mới
```

### Messages
```
GET  /api/messages/:conversationId     - Lấy messages
POST /api/messages                     - Gửi message
PUT  /api/messages/:conversationId/read - Đánh dấu đã đọc
```

---

## 🎯 Socket.IO Events

### Client → Server
```javascript
socket.emit('join_conversation', conversationId)
socket.emit('leave_conversation', conversationId)
socket.emit('typing', { conversationId })
socket.emit('stop_typing', { conversationId })
```

### Server → Client
```javascript
socket.on('new_message', (message) => {})
socket.on('user_typing', (data) => {})
socket.on('user_stop_typing', (data) => {})
```

---

## 🐛 Debug

### Kiểm tra Socket connection
```javascript
// Console
console.log('Socket:', socket);
console.log('Connected:', socket.connected);
console.log('ID:', socket.id);
```

### Kiểm tra API
```javascript
// Console
const token = localStorage.getItem('token');
const response = await fetch('http://localhost:3000/api/conversations', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
console.log(data);
```

### Kiểm tra Database
```javascript
// Xem database.json
{
  "conversations": [...],
  "messages": [...]
}
```

---

## ❌ Lỗi thường gặp

### 1. Socket không connect
**Nguyên nhân**: Server chưa chạy hoặc port sai
**Fix**: Kiểm tra server đang chạy ở port 3000

### 2. Không load được conversations
**Nguyên nhân**: Chưa đăng nhập hoặc token hết hạn
**Fix**: Đăng nhập lại

### 3. Tin nhắn không real-time
**Nguyên nhân**: Socket chưa join room
**Fix**: Kiểm tra console log "Joined room"

### 4. Server chạy nhiều lần
**Nguyên nhân**: Nodemon hoặc multiple terminals
**Fix**: Kill tất cả node processes và chạy lại

---

## 📊 Database Structure

### Conversations
```json
{
  "id": "1234567890",
  "buyerId": "user1",
  "sellerId": "user2",
  "productId": "product1",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Messages
```json
{
  "id": "1234567890",
  "conversationId": "conv1",
  "senderId": "user1",
  "receiverId": "user2",
  "content": "Hello!",
  "read": false,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

## 🚀 Next Steps

- [ ] Add file upload (images)
- [ ] Add emoji picker
- [ ] Add message reactions
- [ ] Add typing indicator animation
- [ ] Add online/offline status
- [ ] Add message notifications
- [ ] Add message search
- [ ] Add conversation archive

---

**Made with ❤️ - Real-time Chat with Socket.IO**
