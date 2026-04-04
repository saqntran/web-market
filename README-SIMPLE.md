# 🎨 Neobrutal Market - Simple Version

Version đơn giản, tối ưu, dễ hiểu - NO CURVES, JUST CODE!

## ✨ Điểm khác biệt

### Version Cũ (Complex)
- ❌ 3 files riêng biệt (server.js, db.js, security.js)
- ❌ Rate limiting, helmet, sanitization
- ❌ Code phức tạp, khó debug
- ❌ 600+ dòng code

### Version Mới (Simple)
- ✅ 1 file server duy nhất (server-simple.js)
- ✅ 1 file API client (api-simple.js)
- ✅ Code đơn giản, dễ hiểu
- ✅ 300 dòng code
- ✅ Vẫn đầy đủ tính năng

## 🚀 Cài đặt nhanh

### Bước 1: Chuyển sang Simple Version

**Windows:**
```bash
switch-to-simple.bat
```

**Linux/Mac:**
```bash
chmod +x switch-to-simple.sh
./switch-to-simple.sh
```

### Bước 2: Chạy server
```bash
npm start
```

### Bước 3: Mở trình duyệt
```
http://localhost:3000
```

## 📁 Cấu trúc mới

```
├── server-simple.js      # Server đơn giản (300 dòng)
├── api-simple.js         # API client đơn giản
├── database.json         # Database JSON
├── index.html            # Trang chủ
├── login.html            # Đăng nhập
├── register.html         # Đăng ký
├── seller-dashboard.html # Dashboard người bán
├── cart.html             # Giỏ hàng
└── package-simple.json   # Dependencies tối thiểu
```

## 🎯 Tính năng

✅ Đăng ký/Đăng nhập (JWT)
✅ Phân quyền Buyer/Seller
✅ CRUD sản phẩm
✅ Giỏ hàng đầy đủ
✅ Responsive design
✅ Logout hoạt động 100%

## 🔧 API Endpoints

### Auth
```
POST /api/auth/register  - Đăng ký
POST /api/auth/login     - Đăng nhập
GET  /api/auth/me        - Lấy user hiện tại
POST /api/auth/logout    - Đăng xuất
```

### Products
```
GET    /api/products           - Lấy tất cả sản phẩm
GET    /api/products/:id       - Lấy 1 sản phẩm
POST   /api/products           - Thêm sản phẩm (seller)
PUT    /api/products/:id       - Cập nhật sản phẩm
DELETE /api/products/:id       - Xóa sản phẩm
GET    /api/products/seller/me - Sản phẩm của tôi
```

### Cart
```
GET    /api/cart           - Lấy giỏ hàng
POST   /api/cart           - Thêm vào giỏ
PUT    /api/cart/:id       - Cập nhật số lượng
DELETE /api/cart/:id       - Xóa khỏi giỏ
DELETE /api/cart           - Xóa tất cả
```

### Stats
```
GET /api/stats - Thống kê
```

## 💡 Code Examples

### Server (server-simple.js)
```javascript
// Đơn giản, dễ hiểu
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  
  const user = db.users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ error: 'Sai email/password' });
  }
  
  const token = jwt.sign({ id: user.id, ... }, JWT_SECRET);
  res.json({ success: true, token, user });
});
```

### API Client (api-simple.js)
```javascript
// Gọn gàng, rõ ràng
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
```

### Logout Handler
```javascript
// Đơn giản, hoạt động 100%
window.doLogout = async function() {
  await logout();
  window.location.href = '/';
};
```

## 🐛 Debug

### Kiểm tra logout
```javascript
// Paste vào console
console.log(typeof window.doLogout);  // "function"
await window.doLogout();
```

### Kiểm tra token
```javascript
localStorage.getItem('token')
```

### Reset database
```bash
del database.json  # Windows
rm database.json   # Linux/Mac
```

## 🔄 Quay lại version cũ

```bash
# Restore old files
mv server-old.js server.js
mv api-old.js api.js
mv package-old.json package.json
```

## 📊 So sánh

| Feature | Complex | Simple |
|---------|---------|--------|
| Lines of code | 600+ | 300 |
| Files | 3 | 1 |
| Dependencies | 10 | 6 |
| Security | ✅ | ⚠️ Basic |
| Easy to understand | ❌ | ✅ |
| Logout works | ⚠️ | ✅ |

## 🎓 Học từ code

Simple version này hoàn hảo để:
- ✅ Học Express.js
- ✅ Hiểu JWT authentication
- ✅ Làm quen với REST API
- ✅ Debug dễ dàng
- ✅ Customize nhanh

## 📝 Notes

- Không có rate limiting (dễ bị brute force)
- Không có input validation chi tiết
- Không có XSS/SQL injection protection
- Phù hợp cho development, không production

## 🚀 Production Ready?

Nếu muốn deploy production, thêm:
- ✅ Rate limiting
- ✅ Input validation
- ✅ HTTPS
- ✅ Environment variables
- ✅ Real database (MongoDB/PostgreSQL)
- ✅ Error logging
- ✅ Monitoring

---

**Made with ❤️ and SIMPLICITY**
