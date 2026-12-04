const DocGiaService = require("../services/docgia.service");
const MongoDB = require("../utils/mongodb.util");
const ApiError = require("../api-error");

exports.create = async (req, res, next) => {
  if (!req.body?.Ten) {
    return next(new ApiError(400, "Tên độc giả không được để trống"));
  }
  try {
    const service = new DocGiaService(MongoDB.client);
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
      new ApiError(400, "Vui lòng nhập Mã độc giả/Số điện thoại và mật khẩu")
    );
  }
  try {
    const service = new DocGiaService(MongoDB.client);
    const docgia = await service.login(username.trim(), password);
    if (!docgia) {
      return next(
        new ApiError(401, "Thông tin đăng nhập độc giả không chính xác")
      );
    }
    return res.send({
      role: "docgia",
      user: docgia,
    });
  } catch (error) {
    return next(new ApiError(500, "Lỗi khi đăng nhập độc giả"));
  }
};

exports.findAll = async (_req, res, next) => {
  try {
    const service = new DocGiaService(MongoDB.client);
    const documents = await service.find({});
    return res.send(documents);
  } catch (error) {
    return next(new ApiError(500, "Đã xảy ra lỗi khi lấy danh sách độc giả"));
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const role = req.headers["x-user-role"];
    const userId = req.headers["x-user-id"];
    const service = new DocGiaService(MongoDB.client);
    const document = await service.findById(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    if (role === "docgia" && document.MaDocGia !== userId) {
      return next(
        new ApiError(403, "Bạn chỉ có thể xem thông tin cá nhân của chính mình!")
      );
    }
    return res.send(service.sanitize(document));
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi lấy độc giả với id=${req.params.id}`)
    );
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const role = req.headers["x-user-role"];
    const userId = req.headers["x-user-id"];
    const service = new DocGiaService(MongoDB.client);

    if (role === "docgia") {
      const existing = await service.findById(req.params.id);
      if (!existing) {
        return next(new ApiError(404, "Không tìm thấy độc giả"));
      }
      if (existing.MaDocGia !== userId) {
        return next(
          new ApiError(403, "Bạn chỉ có thể cập nhật hồ sơ của chính mình!")
        );
      }
    }

    const document = await service.update(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    return res.send({ message: "Cập nhật độc giả thành công", document });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const service = new DocGiaService(MongoDB.client);
    const document = await service.delete(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy độc giả"));
    }
    return res.send({ message: "Xóa độc giả thành công" });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.deleteAll = async (_req, res, next) => {
  try {
    const service = new DocGiaService(MongoDB.client);
    const deletedCount = await service.deleteAll();
    return res.send({
      message: `Đã xóa thành công ${deletedCount} độc giả`,
    });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};
