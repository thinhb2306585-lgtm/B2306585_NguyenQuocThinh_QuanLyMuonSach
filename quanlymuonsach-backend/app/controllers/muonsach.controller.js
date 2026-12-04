const MuonSachService = require("../services/muonsach.service");
const MongoDB = require("../utils/mongodb.util");
const ApiError = require("../api-error");

exports.create = async (req, res, next) => {
  const role = req.headers["x-user-role"];
  const userId = req.headers["x-user-id"];

  const payload = { ...req.body };

  // Nếu là Độc giả gửi yêu cầu mượn sách: ép đúng MaDocGia của họ và chỉ cho trạng thái "Chờ duyệt"
  if (role === "docgia") {
    if (!userId) {
      return next(new ApiError(401, "Vui lòng đăng nhập lại bằng tài khoản Độc giả!"));
    }
    payload.MaDocGia = userId;
    payload.TrangThai = "Chờ duyệt";
    payload.MSNV = "";
  }

  if (!payload?.MaDocGia || !payload?.MaSach) {
    return next(new ApiError(400, "Mã độc giả và Mã sách không được để trống"));
  }
  try {
    const service = new MuonSachService(MongoDB.client);
    const document = await service.create(payload);
    return res.send(document);
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const role = req.headers["x-user-role"];
    const userId = req.headers["x-user-id"];
    const service = new MuonSachService(MongoDB.client);
    const filter = {};

    // Độc giả chỉ được xem danh sách phiếu mượn của chính mình
    if (role === "docgia") {
      filter.MaDocGia = userId;
    } else if (req.query.MaDocGia) {
      filter.MaDocGia = req.query.MaDocGia;
    }

    const documents = await service.find(filter);
    return res.send(documents);
  } catch (error) {
    return next(
      new ApiError(500, "Đã xảy ra lỗi khi lấy danh sách theo dõi mượn sách")
    );
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const service = new MuonSachService(MongoDB.client);
    const document = await service.findById(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn sách"));
    }
    const role = req.headers["x-user-role"];
    const userId = req.headers["x-user-id"];
    if (role === "docgia" && document.MaDocGia !== userId) {
      return next(new ApiError(403, "Bạn không có quyền xem phiếu mượn của người khác!"));
    }
    return res.send(document);
  } catch (error) {
    return next(
      new ApiError(500, `Lỗi khi lấy phiếu mượn sách với id=${req.params.id}`)
    );
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Dữ liệu cập nhật không được để trống"));
  }
  try {
    const service = new MuonSachService(MongoDB.client);
    const document = await service.update(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn sách"));
    }
    return res.send({
      message: "Cập nhật phiếu mượn sách thành công",
      document,
    });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const service = new MuonSachService(MongoDB.client);
    const role = req.headers["x-user-role"];
    const userId = req.headers["x-user-id"];

    // Độc giả chỉ được hủy phiếu của chính mình khi đang ở trạng thái "Chờ duyệt"
    if (role === "docgia") {
      const existing = await service.findById(req.params.id);
      if (!existing) {
        return next(new ApiError(404, "Không tìm thấy phiếu mượn sách"));
      }
      if (existing.MaDocGia !== userId) {
        return next(new ApiError(403, "Bạn không thể hủy phiếu mượn của người khác!"));
      }
      if (existing.TrangThai !== "Chờ duyệt") {
        return next(
          new ApiError(400, "Chỉ có thể hủy yêu cầu khi phiếu đang ở trạng thái Chờ duyệt!")
        );
      }
    }

    const document = await service.delete(req.params.id);
    if (!document) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn sách"));
    }
    return res.send({ message: "Xóa phiếu mượn sách thành công" });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};

exports.deleteAll = async (_req, res, next) => {
  try {
    const service = new MuonSachService(MongoDB.client);
    const deletedCount = await service.deleteAll();
    return res.send({
      message: `Đã xóa thành công ${deletedCount} phiếu mượn sách`,
    });
  } catch (error) {
    return next(new ApiError(400, error.message));
  }
};
