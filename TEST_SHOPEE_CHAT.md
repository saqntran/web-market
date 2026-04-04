# 🛍️ Test Shopee-Style Chat Feature

## ✅ Tính năng đã hoàn thành

### 1. Click "Chat Người Bán" → Mở chat ngay lập tức
- ✅ Button "Chat Người Bán" trên mỗi product card
- ✅ Tự động tạo conversation với seller
- ✅ Tự động mở chat window

### 2. Hiển thị Product Card trong Chat (giống Shopee)
- ✅ Ảnh sản phẩm
- ✅ Tên sản phẩm
- ✅ Giá sản phẩm
- ✅ Button "Xem SP" để quay lại trang sản phẩm

### 3. Auto-send Greeting Message
- ✅ Tin nhắn tự động: "Xin chào! Tôi quan tâm đến sản phẩm '[tên SP]'. Bạn có thể cho tôi biết thêm thông tin không?"

### 4. Real-time Chat với Socket.IO
- ✅ Tin nhắn real-time
- ✅ Typing indicator
- ✅ Unread count

---

## 🧪 Hướng dẫn Test

### Bước 1: Đảm bảo server đang chạy
```bash
# Kiểm tra server
curl http://localhost:3000/api/stats

# Nếu chưa chạy
node server.js
```

### Bước 2: Chuẩn bị 2 tài khoản

**Tài khoản Buyer (Người mua):**
- Email: user@mail.com
- Password: (đã có trong database)

**Tài khoản Seller (Người bán):**
- Email: admin@mail.com
- Password: (đã có trong database)

### Bước 3: Test Flow (giống Shopee)

#### A. Từ phía Buyer:

1. **Đăng nhập** với tài khoản buyer
   ```
   http://localhost:3000/login
   ```

2. **Vào trang chủ** xem sản phẩm
   ```
   http://localhost:3000
   ```

3. **Click "Chat Người Bán"** trên bất kỳ sản phẩm nào
   - Ví dụ: RTX 5090, Aston Martin, etc.

4. **Kiểm tra:**
   - ✅ Chat window mở ngay lập tức
   - ✅ Product card hiển thị ở trên cùng
   - ✅ Tin nhắn chào tự động được gửi
   - ✅ Có thể gửi tin nhắn thêm

#### B. Từ phía Seller:

1. **Mở tab/window mới** (hoặc dùng trình duyệt khác)

2. **Đăng nhập** với tài khoản seller
   ```
   http://localhost:3000/login
   ```

3. **Vào trang Chat**
   ```
   http://localhost:3000/chat
   ```

4. **Kiểm tra:**
   - ✅ Thấy conversation mới từ buyer
   - ✅ Thấy tin nhắn chào từ buyer
   - ✅ Thấy product card
   - ✅ Có thể reply tin nhắn

5. **Test Real-time:**
   - Gửi tin nhắn từ seller
   - Buyer sẽ nhận ngay lập tức (không cần refresh)

---

## 🎯 Test Cases

### Test Case 1: Chat với sản phẩm đầu tiên
```
Product: Renault MildSeven F1 Jacket Vintage
Price: 1,500,000 VNĐ
Expected: Product card hiển thị đúng thông tin
```

### Test Case 2: Chat với nhiều sản phẩm khác nhau
```
1. Chat với RTX 5090
2. Chat với Aston Martin
3. Kiểm tra: Có 2 conversations riêng biệt
```

### Test Case 3: Chat lại với sản phẩm đã chat
```
1. Chat với RTX 5090 lần 1
2. Quay lại trang chủ
3. Chat với RTX 5090 lần 2
Expected: Mở conversation cũ, không tạo mới
```

### Test Case 4: Real-time messaging
```
1. Buyer gửi: "Còn hàng không?"
2. Seller reply: "Còn ạ!"
3. Kiểm tra: Cả 2 bên đều thấy ngay lập tức
```

### Test Case 5: Typing indicator
```
1. Buyer đang gõ tin nhắn
2. Seller thấy "Đang nhập..."
3. Buyer gửi tin nhắn
4. "Đang nhập..." biến mất
```

---

## 🐛 Troubleshooting

### Lỗi: Socket không connect
**Triệu chứng:** Tin nhắn không real-time
**Fix:**
```bash
# Kiểm tra server
curl http://localhost:3000/test-chat.html
# Phải thấy "✅ Connected!"
```

### Lỗi: Product card không hiển thị
**Triệu chứng:** Không thấy ảnh/tên/giá sản phẩm
**Fix:**
- Kiểm tra console log
- Kiểm tra product ID trong URL
- Kiểm tra database.json có product đó không

### Lỗi: Auto-greeting không gửi
**Triệu chứng:** Mở chat nhưng không có tin nhắn tự động
**Fix:**
- Kiểm tra console log
- Kiểm tra function `sendAutoGreeting()` được gọi
- Kiểm tra API `/api/messages` hoạt động

### Lỗi: Không tạo được conversation
**Triệu chứng:** Click "Chat Người Bán" nhưng không chuyển trang
**Fix:**
- Kiểm tra đã đăng nhập chưa
- Kiểm tra console log
- Kiểm tra API `/api/conversations` hoạt động

---

## 📊 Database Structure

### Sau khi test thành công, database.json sẽ có:

```json
{
  "conversations": [
    {
      "id": "1234567890",
      "buyerId": "1775308473175joealg9q7",
      "sellerId": "1775309298091",
      "productId": "1775309504789",
      "createdAt": "2026-04-04T14:00:00.000Z"
    }
  ],
  "messages": [
    {
      "id": "1234567891",
      "conversationId": "1234567890",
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

## ✨ Features Hoàn Chỉnh

### UI/UX giống Shopee:
- ✅ Product card sticky ở đầu chat
- ✅ Button "Xem SP" để quay lại sản phẩm
- ✅ Auto-greeting message
- ✅ Conversation list với product thumbnail
- ✅ Unread badge

### Real-time Features:
- ✅ Socket.IO connection
- ✅ Instant messaging
- ✅ Typing indicator
- ✅ Auto-scroll to latest message
- ✅ Mark as read

### Neobrutal Design:
- ✅ Bold borders (4px)
- ✅ No rounded corners
- ✅ Offset shadows
- ✅ Vibrant colors
- ✅ Material icons

---

## 🚀 Next Steps (Optional)

Nếu muốn phát triển thêm:

1. **Notifications**
   - Browser notifications khi có tin nhắn mới
   - Sound notification

2. **File Upload**
   - Gửi ảnh sản phẩm
   - Gửi file đính kèm

3. **Quick Replies**
   - Template tin nhắn nhanh
   - "Còn hàng", "Giá bao nhiêu", etc.

4. **Order Integration**
   - Đặt hàng trực tiếp từ chat
   - Payment link

5. **Search & Filter**
   - Tìm kiếm tin nhắn
   - Filter conversations

---

**✅ READY TO TEST!**

Server đang chạy, code đã hoàn chỉnh, chỉ cần test theo hướng dẫn trên!
