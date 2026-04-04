# ⚡ Quick Test - Shopee Chat (5 phút)

## 🚀 Bước 1: Khởi động (30 giây)

```bash
# Kiểm tra server đang chạy
node verify-chat.js
```

Nếu thấy "✅ ALL CHECKS PASSED!" → Tiếp tục bước 2

---

## 👤 Bước 2: Test với Buyer (2 phút)

### A. Đăng nhập
1. Mở: **http://localhost:3000/login**
2. Email: **user@mail.com**
3. Password: **(mật khẩu đã có)**
4. Click "Đăng Nhập"

### B. Chat với người bán
1. Trang chủ sẽ hiển thị 4 sản phẩm
2. Chọn bất kỳ sản phẩm nào (ví dụ: RTX 5090)
3. Click nút **"Chat Người Bán"** (màu xanh dương)

### C. Kiểm tra
✅ Chat window mở ngay lập tức
✅ Product card hiển thị ở trên:
   - Ảnh sản phẩm
   - Tên: "RTX 5090 GIGABYTE"
   - Giá: "50,000,000 VNĐ"
   - Button "Xem SP"

✅ Tin nhắn tự động đã được gửi:
   "Xin chào! Tôi quan tâm đến sản phẩm 'RTX 5090 GIGABYTE'. Bạn có thể cho tôi biết thêm thông tin không?"

### D. Gửi thêm tin nhắn
1. Gõ: "Còn hàng không?"
2. Click "Send"
3. Tin nhắn hiển thị ngay lập tức

---

## 🏪 Bước 3: Test với Seller (2 phút)

### A. Mở tab/window mới
- Chrome: Ctrl + Shift + N (Incognito)
- Hoặc dùng trình duyệt khác

### B. Đăng nhập seller
1. Mở: **http://localhost:3000/login**
2. Email: **admin@mail.com**
3. Password: **(mật khẩu đã có)**
4. Click "Đăng Nhập"

### C. Vào trang Chat
1. Click nút **"Chat"** ở header (hoặc vào http://localhost:3000/chat)
2. Thấy conversation mới từ "Người dùng"

### D. Kiểm tra
✅ Conversation list hiển thị:
   - Avatar người mua
   - Tên: "Người dùng"
   - Product thumbnail: RTX 5090
   - Tin nhắn cuối: "Còn hàng không?"
   - Badge đỏ: số tin nhắn chưa đọc

✅ Click vào conversation:
   - Product card hiển thị
   - Thấy 2 tin nhắn từ buyer
   - Có thể reply

### E. Reply tin nhắn
1. Gõ: "Còn ạ! Bạn cần bao nhiêu?"
2. Click "Send"
3. Tin nhắn hiển thị ngay

---

## 🔄 Bước 4: Test Real-time (30 giây)

### Giữ cả 2 windows mở cùng lúc:

**Window 1 (Buyer):**
- Gõ tin nhắn: "Cho em 1 cái"
- Click Send

**Window 2 (Seller):**
- ✅ Tin nhắn hiển thị NGAY LẬP TỨC (không cần refresh)
- Reply: "Ok em! Để anh gửi link thanh toán"

**Window 1 (Buyer):**
- ✅ Reply từ seller hiển thị NGAY LẬP TỨC

---

## 🎯 Test Typing Indicator (30 giây)

**Window 1 (Buyer):**
- Bắt đầu gõ tin nhắn (KHÔNG gửi)

**Window 2 (Seller):**
- ✅ Thấy text "Đang nhập..." ở header

**Window 1 (Buyer):**
- Gửi tin nhắn hoặc dừng gõ

**Window 2 (Seller):**
- ✅ "Đang nhập..." biến mất

---

## ✅ Checklist Hoàn Thành

Sau khi test, bạn đã xác nhận:

- [x] Click "Chat Người Bán" → Mở chat ngay lập tức
- [x] Product card hiển thị đúng (ảnh, tên, giá)
- [x] Auto-greeting message được gửi tự động
- [x] Có thể gửi tin nhắn bình thường
- [x] Real-time: Tin nhắn hiển thị ngay không cần refresh
- [x] Typing indicator hoạt động
- [x] Conversation list hiển thị product thumbnail
- [x] Unread count hiển thị đúng
- [x] UI Neobrutal: bold borders, no curves, shadows

---

## 🐛 Nếu có lỗi

### Lỗi: "Vui lòng đăng nhập"
→ Đăng nhập lại với email/password đúng

### Lỗi: Không mở chat
→ Kiểm tra console (F12) xem lỗi gì
→ Chạy: `node verify-chat.js`

### Lỗi: Tin nhắn không real-time
→ Mở http://localhost:3000/test-chat.html
→ Phải thấy "✅ Connected!"

### Lỗi: Product card không hiển thị
→ Kiểm tra database.json có product đó không
→ Refresh trang chat

---

## 📸 Screenshots Expected

### 1. Trang chủ với button "Chat Người Bán"
```
┌─────────────────────────┐
│ [Product Image]         │
│ RTX 5090 GIGABYTE       │
│ 50,000,000 VNĐ          │
│ ┌─────────────────────┐ │
│ │ Thêm Vào Giỏ        │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Chat Người Bán  💬  │ │ ← Click here
│ └─────────────────────┘ │
└─────────────────────────┘
```

### 2. Chat window với product card
```
┌─────────────────────────────────────┐
│ Chat với Sang (Người bán)           │
├─────────────────────────────────────┤
│ [IMG] RTX 5090 GIGABYTE             │
│       50,000,000 VNĐ    [Xem SP]    │
├─────────────────────────────────────┤
│ Xin chào! Tôi quan tâm đến sản      │
│ phẩm "RTX 5090 GIGABYTE"...         │
│                                      │
│ Còn hàng không?                      │
│                                      │
│                     Còn ạ! Bạn cần  │
│                     bao nhiêu?       │
├─────────────────────────────────────┤
│ [Nhập tin nhắn...]         [SEND]   │
└─────────────────────────────────────┘
```

### 3. Conversation list
```
┌─────────────────────────────────────┐
│ Tin nhắn                            │
├─────────────────────────────────────┤
│ [👤] Người dùng              [2]    │
│      [📦] RTX 5090                  │
│      Còn hàng không?                │
├─────────────────────────────────────┤
│ [👤] Khách hàng 2            [1]    │
│      [📦] Aston Martin              │
│      Giá bao nhiêu?                 │
└─────────────────────────────────────┘
```

---

## 🎉 Kết quả

Nếu tất cả các bước trên đều ✅:

**CHÚC MỪNG! Shopee-style chat đã hoạt động hoàn hảo!**

Bạn có thể:
- Chat với nhiều sản phẩm khác nhau
- Chat với nhiều người bán khác nhau
- Mỗi conversation sẽ có product card riêng
- Tất cả đều real-time

---

## 📚 Tài liệu thêm

- **TEST_SHOPEE_CHAT.md** - Hướng dẫn chi tiết
- **SHOPEE_CHAT_FLOW.md** - Technical flow và code
- **CHAT_GUIDE.md** - Troubleshooting guide

---

**⏱️ Tổng thời gian test: ~5 phút**
**✅ Feature: HOÀN THÀNH**
