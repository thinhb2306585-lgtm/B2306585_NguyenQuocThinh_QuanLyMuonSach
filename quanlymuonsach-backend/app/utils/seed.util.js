const { hashPassword } = require("./password.util");

async function ensureSampleData(client, force = false) {
  const db = client.db();
  const sachCol = db.collection("SACH");
  if (!force) {
    const count = await sachCol.countDocuments();
    if (count > 0) return;
  }

  console.log("Đang nạp dữ liệu mẫu cho QuanLyMuonSach...");

  const nxbCol = db.collection("NHAXUATBAN");
  await nxbCol.deleteMany({});
  await nxbCol.insertMany([
    {
      MaNXB: "NXB001",
      TenNXB: "NXB Trẻ",
      DiaChi: "161B Lý Chính Thắng, Quận 3, TP.HCM",
    },
    {
      MaNXB: "NXB002",
      TenNXB: "NXB Kim Đồng",
      DiaChi: "55 Quang Trung, Hai Bà Trưng, Hà Nội",
    },
    {
      MaNXB: "NXB003",
      TenNXB: "NXB Giáo Dục Việt Nam",
      DiaChi: "81 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
    },
    {
      MaNXB: "NXB004",
      TenNXB: "NXB Đại học Cần Thơ",
      DiaChi: "Khu II, Đường 3/2, Ninh Kiều, Cần Thơ",
    },
  ]);

  await sachCol.deleteMany({});
  await sachCol.insertMany([
    {
      MaSach: "S001",
      TenSach: "Mắt Biếc",
      DonGia: 110000,
      SoQuyen: 12,
      NamXuatBan: 2021,
      MaNXB: "NXB001",
      TacGia: "Nguyễn Nhật Ánh",
    },
    {
      MaSach: "S002",
      TenSach: "Dế Mèn Phiêu Lưu Ký",
      DonGia: 65000,
      SoQuyen: 8,
      NamXuatBan: 2020,
      MaNXB: "NXB002",
      TacGia: "Tô Hoài",
    },
    {
      MaSach: "S003",
      TenSach: "Lập Trình Ứng Dụng Web với Node.js và Vue.js",
      DonGia: 145000,
      SoQuyen: 15,
      NamXuatBan: 2023,
      MaNXB: "NXB004",
      TacGia: "Khoa CNTT & TT - ĐHCT",
    },
    {
      MaSach: "S004",
      TenSach: "Cấu Trúc Dữ Liệu và Giải Thuật",
      DonGia: 125000,
      SoQuyen: 10,
      NamXuatBan: 2022,
      MaNXB: "NXB003",
      TacGia: "Lê Minh Hoàng",
    },
    {
      MaSach: "S005",
      TenSach: "Tôi Thấy Hoa Vàng Trên Cỏ Xanh",
      DonGia: 98000,
      SoQuyen: 6,
      NamXuatBan: 2019,
      MaNXB: "NXB001",
      TacGia: "Nguyễn Nhật Ánh",
    },
  ]);

  const defaultReaderPass = await hashPassword("123");
  const adminPass = await hashPassword("admin");

  const docGiaCol = db.collection("DOCGIA");
  await docGiaCol.deleteMany({});
  await docGiaCol.insertMany([
    {
      MaDocGia: "DG001",
      HoLot: "Nguyễn Văn",
      Ten: "An",
      NgaySinh: "2004-05-15",
      Phai: "Nam",
      DiaChi: "Ninh Kiều, Cần Thơ",
      DienThoai: "0901234567",
      Password: defaultReaderPass,
    },
    {
      MaDocGia: "DG002",
      HoLot: "Trần Thị Ngọc",
      Ten: "Bích",
      NgaySinh: "2004-08-22",
      Phai: "Nữ",
      DiaChi: "Bình Thủy, Cần Thơ",
      DienThoai: "0912345678",
      Password: defaultReaderPass,
    },
    {
      MaDocGia: "DG003",
      HoLot: "Lê Hoàng",
      Ten: "Khang",
      NgaySinh: "2003-11-10",
      Phai: "Nam",
      DiaChi: "Cái Răng, Cần Thơ",
      DienThoai: "0987654321",
      Password: defaultReaderPass,
    },
  ]);

  const nhanVienCol = db.collection("NhanVien");
  await nhanVienCol.deleteMany({});
  await nhanVienCol.insertMany([
    {
      MSNV: "NV001",
      HoTenNV: "Phạm Minh Tuấn",
      Password: adminPass,
      ChucVu: "Quản trị viên",
      DiaChi: "Quận Ninh Kiều, TP. Cần Thơ",
      SoDienThoai: "0962788899",
    },
    {
      MSNV: "NV002",
      HoTenNV: "Lý Thu Thảo",
      Password: defaultReaderPass,
      ChucVu: "Thủ thư",
      DiaChi: "Quận Bình Thủy, TP. Cần Thơ",
      SoDienThoai: "0939112233",
    },
  ]);

  const muonSachCol = db.collection("THEODOIMUONSACH");
  await muonSachCol.deleteMany({});
  await muonSachCol.insertMany([
    {
      MaDocGia: "DG001",
      MaSach: "S003",
      NgayMuon: "2026-11-20",
      NgayTra: "2026-12-10",
      TrangThai: "Đang mượn",
      MSNV: "NV001",
    },
    {
      MaDocGia: "DG002",
      MaSach: "S001",
      NgayMuon: "2026-11-10",
      NgayTra: "2026-11-24",
      TrangThai: "Đã trả",
      MSNV: "NV002",
    },
    {
      MaDocGia: "DG003",
      MaSach: "S002",
      NgayMuon: "2026-11-28",
      NgayTra: "2026-12-12",
      TrangThai: "Chờ duyệt",
      MSNV: "",
    },
  ]);

  console.log("Đã nạp dữ liệu mẫu thành công!");
}

module.exports = { ensureSampleData };
