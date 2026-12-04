const NhanVienService = require("../services/nhanvien.service");
const MongoDB = require("../utils/mongodb.util");
const ApiError = require("../api-error");
const { signToken } = require("../utils/jwt.util");
const { createOtp, verifyAndConsumeOtp } = require("../utils/otp.util");

exports.create = async (req, res, next) => {
  if (!req.body?.HoTenNV) {
    return next(new ApiError(400, "Họ tên nhân viên không được để trống"));
  }
  try {
    const service = new NhanVienService(MongoDB.client);
    const document = await service.create(req.body);
    return res.send(document);
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.login = async (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return next(
      new ApiError(400, "Vui lòng nhập MSNV/Số điện thoại và mật khẩu")
    );
  }
  try {
    const service = new NhanVienService(MongoDB.client);
    const nv = await service.login(username.trim(), password);
    if (!nv) {
      return next(
        new ApiError(401, "Mã số nhân viên hoặc mật khẩu không chính xác")
      );
    }
    const { token, expiresAt } = signToken({
      role: "nhanvien",
      id: nv.MSNV,
      chucVu: nv.ChucVu || "",
    });
    return res.send({
      role: "nhanvien",
      user: nv,
      token,
      expiresAt,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi đăng nhập nhân viên"));
  }
};

exports.forgotPassword = async (req, res, next) => {
  const msnv = req.body?.msnv?.trim();
  const soDienThoai = req.body?.soDienThoai?.trim();
  if (!msnv || !soDienThoai) {
    return next(
      new ApiError(
        400,
        "Vui lòng nhập đầy đủ Mã số nhân viên (MSNV) và Số điện thoại đã đăng ký!"
      )
    );
  }
  try {
    const service = new NhanVienService(MongoDB.client);
    const nv = await service.findByCodeAndPhone(msnv, soDienThoai);
    if (!nv) {
      return next(
        new ApiError(
          404,
          "Không tìm thấy tài khoản Nhân viên khớp với MSNV và Số điện thoại này!"
        )
      );
    }
    const { otp, expiresAt, ttlMinutes } = createOtp("nhanvien", nv.MSNV);
    console.log("============================================================");
    console.log(
      `[OTP QUÊN MẬT KHẨU - NHÂN VIÊN] Tài khoản: ${nv.MSNV} | SĐT: ${nv.SoDienThoai}`
    );
    console.log(
      `>>> MÃ XÁC NHẬN OTP: ${otp} (Hiệu lực ${ttlMinutes} phút, dùng 1 lần) <<<`
    );
    console.log("============================================================");
    return res.send({
      message: `Mã xác nhận OTP đã được gửi về Terminal hệ thống (hiệu lực ${ttlMinutes} phút).`,
      msnv: nv.MSNV,
      expiresAt,
      ttlMinutes,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi tạo mã xác nhận đặt lại mật khẩu!"));
  }
};

exports.resetPassword = async (req, res, next) => {
  const msnv = req.body?.msnv?.trim();
  const otp = req.body?.otp?.trim();
  const newPassword = req.body?.newPassword;

  if (!msnv || !otp || !newPassword) {
    return next(
      new ApiError(400, "Vui lòng nhập đầy đủ MSNV, Mã OTP và Mật khẩu mới!")
    );
  }
  if (String(newPassword).length < 3) {
    return next(new ApiError(400, "Mật khẩu mới phải có ít nhất 3 ký tự!"));
  }

  try {
    verifyAndConsumeOtp("nhanvien", msnv, otp);
    const service = new NhanVienService(MongoDB.client);
    const updated = await service.resetPassword(msnv, newPassword);
    if (!updated) {
      return next(new ApiError(404, "Không tìm thấy tài khoản nhân viên!"));
    }
    return res.send({
      message:
        "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.",
    });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.findAll = async (_req, res, next) => {
  try {
    const service = new NhanVienService(MongoDB.client);
    const documents = await service.find({});
    return res.send(documents);
  } catch (error) {
    return next(new ApiError(500, "Đã xảy ra lỗi khi lấy danh sách nhân viên"));
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const service = new NhanVienService(MongoDB.client);
    const document = await service.findById(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }
    return res.send(service.sanitize(document));
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi lấy nhân viên với id=${req.params.id}`)
    );
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const service = new NhanVienService(MongoDB.client);
    const document = await service.update(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }
    return res.send({ message: "Cập nhật nhân viên thành công", document });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const service = new NhanVienService(MongoDB.client);
    const currentUserId = req.headers["x-user-id"] || "";
    const document = await service.delete(req.params.id, currentUserId);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }
    return res.send({ message: "Xóa nhân viên thành công" });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.deleteAll = async (_req, res, next) => {
  try {
    const service = new NhanVienService(MongoDB.client);
    const deletedCount = await service.deleteAll();
    return res.send({
      message: `Đã xóa thành công ${deletedCount} nhân viên`,
    });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};
