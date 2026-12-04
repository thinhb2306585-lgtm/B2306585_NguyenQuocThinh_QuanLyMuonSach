# Hệ thống Quản lý Mượn Sách (CT449 - Phát triển Ứng dụng Web)

Website quản lý mượn trả sách thư viện được xây dựng theo kiến trúc **MEVN Stack**:
- **Backend**: Node.js, Express 5, MongoDB 7, `bcryptjs` (mã hóa mật khẩu một chiều), `jsonwebtoken` (JWT Token có thời hạn) (`quanlymuonsach-backend`)
- **Frontend**: Vue 3, Vue Router 4, Axios, Bootstrap 4, Font Awesome, Vite (`quanlymuonsach-frontend`)

## Tính năng nổi bật
- **Xác thực & Bảo mật**: Mã hóa mật khẩu một chiều bằng `bcryptjs`, xác thực phiên bằng **JWT Token có thời hạn** (tự động hết phiên và yêu cầu đăng nhập lại), phân quyền 4 cấp (**Khách vãng lai**, **Độc giả**, **Thủ thư**, **Quản trị viên**), **Quên mật khẩu 2 bước bằng mã OTP 6 số** (hiệu lực 5 phút, dùng 1 lần).
- **Quản lý thư viện đầy đủ 5 bảng**: `NHAXUATBAN`, `SACH` (hỗ trợ tải ảnh bìa từ máy tính), `DOCGIA`, `NhanVien`, `THEODOIMUONSACH` (tự đồng bộ tồn kho `SoQuyen`, cảnh báo quá hạn trả).

## Cấu trúc thư mục

- `quanlymuonsach-backend/` — RESTful API cho 5 collection: `NHAXUATBAN`, `SACH`, `DOCGIA`, `NhanVien`, `THEODOIMUONSACH`
- `quanlymuonsach-frontend/` — Giao diện người dùng (Khách vãng lai, Độc giả, Thủ thư, Quản trị viên)
- `SoDo_QuanLyMuonSach.mdj` — Các sơ đồ Use Case & ERD (StarUML)

## Hướng dẫn cài đặt và chạy dự án

### 1. Yêu cầu môi trường
- Node.js (>= 18)
- MongoDB (đang chạy tại `mongodb://127.0.0.1:27017`)

### 2. Chạy Backend (Cổng 3000)
```bash
cd quanlymuonsach-backend
npm install
npm start
```
> Khi khởi động lần đầu (nếu cơ sở dữ liệu `QuanLyMuonSach` chưa có dữ liệu), hệ thống sẽ tự động nạp dữ liệu mẫu. Bạn cũng có thể chạy `npm run seed` để đặt lại dữ liệu mẫu.

### 3. Chạy Frontend (Cổng 3001)
```bash
cd quanlymuonsach-frontend
npm install
npm run dev
```
Truy cập ứng dụng tại: **http://localhost:3001**

## Tài khoản mẫu
- **Quản trị viên**: `NV001` / `admin`
- **Thủ thư**: `NV002` / `123`
- **Độc giả**: `DG001` / `123` (hoặc tự đăng ký tài khoản mới trên giao diện)
