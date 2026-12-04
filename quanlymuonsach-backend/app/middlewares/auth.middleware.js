const ApiError = require("../api-error");
const MongoDB = require("../utils/mongodb.util");
const { ObjectId } = require("mongodb");
const { verifyToken } = require("../utils/jwt.util");

function isAdminChucVu(chucVu) {
  return /(quản trị|admin)/i.test(String(chucVu || ""));
}

/**
 * Giải mã & xác thực JWT từ header Authorization: Bearer <token>.
 * - Nếu có Bearer token: bắt buộc kiểm tra chữ ký & thời hạn (hết hạn / sai -> trả 401),
 *   sau đó ghi đè x-user-role & x-user-id bằng thông tin đã xác thực từ JWT.
 * - Nếu không có Bearer token: giữ tương thích với header x-user-role (chặn guest/sai quyền)
 *   và cho phép test trực tiếp API qua Postman khi không gửi header.
 */
function resolveAuthContext(req) {
  const authHeader = req.headers["authorization"] || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (!token) {
      return {
        error: new ApiError(401, "Token xác thực không hợp lệ, vui lòng đăng nhập lại!"),
      };
    }
    try {
      const decoded = verifyToken(token);
      req.auth = decoded;
      req.headers["x-user-role"] = decoded.role;
      req.headers["x-user-id"] = decoded.id;
      return { role: decoded.role, userId: decoded.id, fromJwt: true };
    } catch (err) {
      if (err && err.name === "TokenExpiredError") {
        return {
          error: new ApiError(
            401,
            "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!"
          ),
        };
      }
      return {
        error: new ApiError(
          401,
          "Token xác thực không hợp lệ, vui lòng đăng nhập lại!"
        ),
      };
    }
  }

  return {
    role: req.headers["x-user-role"],
    userId: req.headers["x-user-id"],
    fromJwt: false,
  };
}

function requireStaff(req, _res, next) {
  const ctx = resolveAuthContext(req);
  if (ctx.error) return next(ctx.error);
  if (ctx.role && ctx.role !== "nhanvien") {
    return next(
      new ApiError(403, "Bạn không có quyền Nhân viên để thực hiện thao tác này!")
    );
  }
  return next();
}

async function requireAdmin(req, _res, next) {
  const ctx = resolveAuthContext(req);
  if (ctx.error) return next(ctx.error);
  if (!ctx.role) {
    return next();
  }
  if (ctx.role !== "nhanvien") {
    return next(
      new ApiError(403, "Chỉ Quản trị viên mới có quyền quản lý Nhân viên!")
    );
  }

  const userId = ctx.userId;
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
  const ctx = resolveAuthContext(req);
  if (ctx.error) return next(ctx.error);
  if (ctx.role === "guest") {
    return next(
      new ApiError(401, "Vui lòng đăng nhập để thực hiện thao tác này!")
    );
  }
  return next();
}

module.exports = {
  isAdminChucVu,
  resolveAuthContext,
  requireStaff,
  requireAdmin,
  requireLoggedIn,
};
