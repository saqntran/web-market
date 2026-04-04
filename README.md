# 🎨 Neobrutal Market

Nền tảng marketplace với phong cách Neobrutal độc đáo - NO CURVES, JUST VIBES!

## ✨ Tính năng

- 🔐 Đăng ký/Đăng nhập với 2 loại tài khoản: Người mua & Người bán
- 🛍️ Hiển thị sản phẩm với filter theo danh mục
- 🔍 Tìm kiếm và sắp xếp sản phẩm
- 📦 Người bán có thể thêm/xóa sản phẩm
- 🛒 Giỏ hàng (đang phát triển)
- 📊 Thống kê real-time

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Node.js (v14 trở lên)
- npm hoặc yarn

### Bước 1: Clone hoặc tải project
```bash
# Nếu có git
git clone <repository-url>
cd neobrutal-market

# Hoặc giải nén file zip vào thư mục
```

### Bước 2: Cài đặt dependencies
```bash
npm install
```

### Bước 3: Cấu hình (tùy chọn)
```bash
# Copy file .env.example thành .env
cp .env.example .env

# Chỉnh sửa .env nếu cần
# Mặc định server chạy ở port 3000
```

### Bước 4: Chạy server

**Cách 1: Chạy trực tiếp (Windows)**
```bash
# Double click file start.bat
# Hoặc chạy trong terminal:
start.bat
```

**Cách 2: Chạy trực tiếp (Linux/Mac)**
```bash
chmod +x start.sh
./start.sh
```

**Cách 3: Dùng npm**
```bash
npm start
```

**Cách 4: Với nodemon (auto-reload)**
```bash
npm run dev
```

### Bước 5: Mở trình duyệt
Truy cập: **http://localhost:3000**

🎉 Xong! Website đã sẵn sàng!

---

### ⚠️ Lỗi "Port đang được sử dụng"?

Nếu gặp lỗi `EADDRINUSE: address already in use :::3000`:

**Giải pháp 1: Kill process tự động**
```bash
npm run kill-port
```

**Giải pháp 2: Đổi port**
```bash
# Tạo file .env và thêm:
PORT=3001
```

**Giải pháp 3: Kill thủ công (Windows)**
```bash
# Tìm process
netstat -ano | findstr :3000

# Kill process (thay PID bằng số tìm được)
taskkill /PID <PID> /F
```

**Giải pháp 4: Kill thủ công (Linux/Mac)**
```bash
# Tìm và kill
lsof -ti:3000 | xargs kill -9
```

## 🎯 Sử dụng

### Cho Người Mua
1. **Đăng ký** - Chọn "Người mua"
2. **Đăng nhập** - Sử dụng email và mật khẩu
3. **Duyệt sản phẩm** - Lọc theo danh mục, tìm kiếm, sắp xếp
4. **Thêm vào giỏ** - Click "Thêm vào giỏ" trên sản phẩm
5. **Xem giỏ hàng** - Click icon giỏ hàng ở header
6. **Thanh toán** - (Đang phát triển)

### Cho Người Bán
1. **Đăng ký** - Chọn "Người bán"
2. **Đăng nhập** - Sử dụng email và mật khẩu
3. **Vào Dashboard** - Click "Dashboard" ở header
4. **Thêm sản phẩm** - Điền form và upload
5. **Quản lý sản phẩm** - Xem, chỉnh sửa, xóa sản phẩm

### Responsive Design
- 📱 **Mobile** - Tối ưu cho điện thoại (< 768px)
- 📱 **Tablet** - Tối ưu cho máy tính bảng (768px - 1024px)
- 💻 **Desktop** - Tối ưu cho máy tính (> 1024px)

## 🛠️ Tech Stack

- **Frontend**: HTML, TailwindCSS, Vanilla JavaScript
- **Backend**: Node.js, Express
- **Auth**: JWT, bcryptjs
- **Database**: In-memory (có thể thay bằng MongoDB/PostgreSQL)

## 📁 Cấu trúc thư mục

```
├── index.html              # Trang chủ
├── login.html              # Trang đăng nhập
├── register.html           # Trang đăng ký
├── seller-dashboard.html   # Dashboard người bán
├── cart.html               # Trang giỏ hàng
├── api.js                  # API client
├── server.js               # Express server
├── db.js                   # Database operations
├── security.js             # Security middleware
├── database.json           # JSON database file
├── package.json            # Dependencies
├── .env.example            # Environment variables example
├── .gitignore              # Git ignore file
└── README.md               # Tài liệu
```

## 🔒 Bảo Mật

Hệ thống đã tích hợp nhiều lớp bảo mật:

### Bảo vệ chống tấn công
- ✅ **Rate Limiting** - Giới hạn số request để chống brute force
- ✅ **Helmet.js** - Security headers (XSS, clickjacking, etc.)
- ✅ **Input Sanitization** - Làm sạch dữ liệu đầu vào
- ✅ **SQL Injection Prevention** - Phát hiện và chặn SQL injection
- ✅ **XSS Protection** - Chống Cross-Site Scripting
- ✅ **NoSQL Injection Prevention** - Bảo vệ khỏi NoSQL injection
- ✅ **Password Hashing** - Bcrypt với salt rounds 12
- ✅ **JWT Authentication** - Token-based auth với expiry
- ✅ **CORS Protection** - Kiểm soát cross-origin requests
- ✅ **Suspicious Activity Detection** - Phát hiện hành vi đáng ngờ

### Rate Limits
- Auth endpoints: 5 requests / 15 phút
- API endpoints: 100 requests / 15 phút  
- Sensitive operations: 10 requests / giờ

### Logs
Tất cả hoạt động đáng ngờ được ghi log với thông tin:
- IP address
- User agent
- Request details
- Timestamp

## 💾 Database

Dữ liệu được lưu trong file `database.json` với cấu trúc:

```json
{
  "users": [...],
  "products": [...],
  "cart": [...],
  "orders": [...]
}
```

**Lưu ý**: Trong production nên chuyển sang MongoDB hoặc PostgreSQL để tăng hiệu suất và bảo mật.

- ❌ Không bo góc (border-radius: 0)
- ⬛ Viền đen đậm 4px
- 🎯 Shadow offset (6px_6px_0px)
- 🌈 Màu sắc tươi sáng (#a400a4, #080cff, #ff6b35)
- 🔤 Font Poppins (headline) & Inter (body)

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user
- `POST /api/auth/logout` - Đăng xuất

### Products
- `GET /api/products` - Lấy tất cả sản phẩm
- `GET /api/products/:id` - Lấy 1 sản phẩm
- `POST /api/products` - Thêm sản phẩm (seller only)
- `PUT /api/products/:id` - Cập nhật sản phẩm
- `DELETE /api/products/:id` - Xóa sản phẩm
- `GET /api/products/seller/me` - Lấy sản phẩm của seller

### Cart
- `GET /api/cart` - Lấy giỏ hàng
- `POST /api/cart` - Thêm vào giỏ
- `PUT /api/cart/:productId` - Cập nhật số lượng
- `DELETE /api/cart/:productId` - Xóa khỏi giỏ

### Stats
- `GET /api/stats` - Thống kê tổng quan

## 🔮 Phát triển tiếp

- [ ] Tích hợp database thực (MongoDB/PostgreSQL)
- [ ] Hoàn thiện trang giỏ hàng
- [ ] Thanh toán online (VNPay, Momo, ZaloPay)
- [ ] Upload ảnh sản phẩm lên cloud (Cloudinary, AWS S3)
- [ ] Chat giữa người mua và người bán
- [ ] Đánh giá & review sản phẩm
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] Order tracking
- [ ] Wishlist
- [ ] Product recommendations
- [ ] Multi-language support

## 🐛 Troubleshooting

### Lỗi đăng xuất không hoạt động

**Bước 1: Kiểm tra console**
1. Mở DevTools (F12)
2. Vào tab Console
3. Gõ: `typeof window.handleLogout`
4. Kết quả phải là: `"function"`

**Bước 2: Test logout trực tiếp**
1. Mở: http://localhost:3000/test-logout.html
2. Click "Test Login" để đăng nhập
3. Click "Test Logout" để kiểm tra
4. Xem log để debug

**Bước 3: Test trong console**
```javascript
// Kiểm tra token
localStorage.getItem('token')

// Test logout
await logout()

// Kiểm tra token sau logout
localStorage.getItem('token')  // Phải là null

// Test window.handleLogout
await window.handleLogout()
```

**Bước 4: Clear cache**
```javascript
// Clear tất cả localStorage
localStorage.clear()

// Reload page
location.reload()
```

### Port đã được sử dụng
```bash
# Thay đổi port trong .env
PORT=3001
```

### Lỗi khi cài đặt dependencies
```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### Database bị lỗi
```bash
# Xóa database.json để reset
rm database.json
# Server sẽ tự tạo file mới khi khởi động
```

## 🤝 Contributing

Mọi đóng góp đều được chào đón! Hãy tạo Pull Request hoặc Issue.

## 📞 Liên hệ

Nếu có câu hỏi hoặc cần hỗ trợ, vui lòng tạo Issue trên GitHub.

## 📄 License

MIT License - Tự do sử dụng và phát triển!

---

**Made with ❤️ and NO CURVES**
