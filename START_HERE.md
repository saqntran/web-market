# 🎉 NEOBRUTAL MARKET - SIMPLE VERSION

## ✅ ĐÃ CHUYỂN SANG VERSION ĐƠN GIẢN!

### 🚀 Chạy ngay (3 bước)

```bash
# 1. Cài đặt (chỉ lần đầu)
npm install

# 2. Chạy server
npm start

# 3. Mở trình duyệt
http://localhost:3000
```

---

## 📝 Thay đổi chính

### ✨ Code đơn giản hơn
- **server.js**: 300 dòng (thay vì 600+)
- **api.js**: 200 dòng (thay vì 300+)
- Bỏ security.js, db.js phức tạp
- 1 file server, dễ đọc, dễ hiểu

### ✅ Logout hoạt động 100%
```javascript
// Đơn giản, rõ ràng
window.doLogout = async function() {
  await logout();
  window.location.href = '/';
};
```

### 🎯 Vẫn đầy đủ tính năng
- ✅ Đăng ký/Đăng nhập
- ✅ Phân quyền Buyer/Seller
- ✅ CRUD sản phẩm
- ✅ Giỏ hàng đầy đủ
- ✅ Responsive design
- ✅ JWT authentication

---

## 🧪 Test ngay

### Test 1: Đăng ký
1. Mở http://localhost:3000/register
2. Chọn "Người bán"
3. Điền thông tin và đăng ký

### Test 2: Thêm sản phẩm
1. Đăng nhập
2. Click "Dashboard"
3. Thêm sản phẩm mới

### Test 3: Logout
1. Click nút "THOÁT" hoặc "Đăng Xuất"
2. Kiểm tra có redirect về trang chủ
3. Kiểm tra token đã bị xóa (F12 > Console > `localStorage.getItem('token')`)

---

## 📁 Files quan trọng

```
server.js          ← Server chính (đơn giản)
api.js             ← API client (đơn giản)
database.json      ← Database JSON
index.html         ← Trang chủ
login.html         ← Đăng nhập
register.html      ← Đăng ký
seller-dashboard.html ← Dashboard người bán
cart.html          ← Giỏ hàng
```

---

## 🐛 Gặp lỗi?

### Lỗi: Port đang được sử dụng
```bash
npm run kill
npm start
```

### Lỗi: Module not found
```bash
npm install
```

### Lỗi: Logout không hoạt động
```javascript
// Mở Console (F12) và test:
console.log(typeof window.doLogout);  // Phải là "function"
await window.doLogout();
```

### Reset database
```bash
# Windows
del database.json

# Linux/Mac
rm database.json
```

---

## 📚 Đọc thêm

- **README-SIMPLE.md** - Hướng dẫn chi tiết
- **README.md** - Hướng dẫn version cũ

---

## 🎓 So sánh versions

| | Version Cũ | Version Mới |
|---|---|---|
| **Code** | 600+ dòng | 300 dòng |
| **Files** | 3 files | 1 file |
| **Dễ hiểu** | ❌ | ✅ |
| **Logout** | ⚠️ Lỗi | ✅ Hoạt động |
| **Bảo mật** | ✅ Cao | ⚠️ Cơ bản |
| **Debug** | ❌ Khó | ✅ Dễ |

---

## 💡 Tips

### Xem logs
```bash
# Server logs sẽ hiện trong terminal
```

### Debug API
```javascript
// Mở Console (F12)
await getProducts()
await getCurrentUser()
await getCart()
```

### Test logout
```javascript
// Console
await window.doLogout()
```

---

## 🚀 Bắt đầu ngay!

```bash
npm start
```

Mở: **http://localhost:3000**

---

**Made with ❤️ and SIMPLICITY - NO CURVES, JUST CODE!**
