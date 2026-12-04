const ApiError = require("../api-error");
const MongoDB = require("../utils/mongodb.util");
const { ObjectId } = require("mongodb");

function isAdminChucVu(chucVu) {
  return /(quản trị|admin)/i.test(String(chucVu || ""));
}

/**
 * Middleware phân quyền dựa trên header do Frontend gửi lên (x-user-role, x-user-id).
 * - Nếu gọi từ trình duyệt (Frontend luôn gửi x-user-role: 'guest' | 'docgia' | 'nhanvien'),
 *   hệ thống kiểm tra quyền chặt chẽ.
 * - Nếu không có header (ví dụ sinh viên dùng Postman test trực tiếp API), vẫn cho phép test dễ dàng.
 */
function requireStaff(req, _res, next) {
  const role = req.headers["x-user-role"];
  if (role && role !== "nhanvien") {
    return next(
      new ApiError(403, "Bạn không có quyền Nhân viên để thực hiện thao tác này!")
    );
  }
  return next();
}

async function requireAdmin(req, _res, next) {
  const role = req.headers["x-user-role"];
  if (!role) {
    return next();
  }
  if (role !== "nhanvien") {
    return next(
      new ApiError(403, "Chỉ Quản trị viên mới có quyền quản lý Nhân viên!")
    );
  }

  const userId = req.headers["x-user-id"];
  if (!userId) {
    return next(
      new ApiError(403, "Không xác định được tài khoản Quản trị viên!")
    );
  }

  try {
    const col = MongoDB.client.db().collection("NhanVien");
    let staff = await col.findOne({ MSNV: userId });
    if (!staff && ObjectId.isValid(userId)) {
      staff = await col.findOne({ _id: new ObjectId(userId) });
    }
    if (!staff || !isAdminChucVu(staff.ChucVu)) {
      return next(
        new ApiError(
          403,
          "Chỉ Quản trị viên mới có quyền quản lý tài khoản Nhân viên!"
        )
      );
    }
    return next();
  } catch (error) {
    return next(new ApiError(500, "Lỗi kiểm tra quyền Quản trị viên!"));
  }
}

function requireLoggedIn(req, _res, next) {
  const role = req.headers["x-user-role"];
  if (role === "guest") {
    return next(
      new ApiError(401, "Vui lòng đăng nhập để thực hiện thao tác này!")
    );
  }
  return next();
}

module.exports = {
  isAdminChucVu,
  requireStaff,
  requireAdmin,
  requireLoggedIn,
};
