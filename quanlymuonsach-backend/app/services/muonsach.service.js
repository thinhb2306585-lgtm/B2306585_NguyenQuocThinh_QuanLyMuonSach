const { ObjectId } = require("mongodb");
const { getLocalToday } = require("../utils/date.util");

const VALID_STATUSES = ["Chờ duyệt", "Đang mượn", "Đã trả"];
const MAX_ACTIVE_BORROWS = 3;

class MuonSachService {
  constructor(client) {
    this.MuonSach = client.db().collection("THEODOIMUONSACH");
    this.Sach = client.db().collection("SACH");
    this.DocGia = client.db().collection("DOCGIA");
    this.NhanVien = client.db().collection("NhanVien");
  }

  extractData(payload) {
    const record = {
      MaDocGia: payload.MaDocGia?.trim(),
      MaSach: payload.MaSach?.trim(),
      NgayMuon: payload.NgayMuon,
      NgayTra: payload.NgayTra !== undefined ? payload.NgayTra : undefined,
      TrangThai: payload.TrangThai,
      MSNV: payload.MSNV !== undefined ? payload.MSNV.trim() : undefined,
    };
    Object.keys(record).forEach(
      (key) => record[key] === undefined && delete record[key]
    );
    return record;
  }

  validateDates(ngayMuon, ngayTra) {
    if (!ngayMuon) {
      throw new Error("Ngày mượn không được để trống!");
    }
    if (ngayTra && ngayTra < ngayMuon) {
      throw new Error("Ngày trả phải lớn hơn hoặc bằng ngày mượn!");
    }
  }

  async checkBorrowEligibility(maDocGia, excludeId = null, checkLimit = true) {
    const query = {
      MaDocGia: maDocGia,
      TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const cursor = await this.MuonSach.find(query);
    const activeRecords = await cursor.toArray();
    const today = getLocalToday();

    // 1. Chặn mượn sách mới nếu độc giả đang có phiếu quá hạn chưa trả
    const overdue = activeRecords.find(
      (r) => r.TrangThai === "Đang mượn" && r.NgayTra && r.NgayTra < today
    );
    if (overdue) {
      throw new Error(
        `Độc giả ${maDocGia} hiện có phiếu mượn quá hạn trả (sách ${overdue.MaSach}, hạn trả ${overdue.NgayTra}). Vui lòng trả sách quá hạn trước khi mượn thêm!`
      );
    }

    // 2. Giới hạn tối đa 3 quyển đang mượn / chờ duyệt cùng lúc
    if (checkLimit && activeRecords.length >= MAX_ACTIVE_BORROWS) {
      throw new Error(
        `Độc giả ${maDocGia} đã đạt giới hạn tối đa ${MAX_ACTIVE_BORROWS} quyển đang mượn / chờ duyệt cùng lúc! Vui lòng trả bớt sách trước khi mượn thêm.`
      );
    }
  }

  async create(payload) {
    const record = this.extractData(payload);
    if (!record.NgayMuon) {
      record.NgayMuon = getLocalToday();
    }
    if (record.NgayTra === undefined) {
      record.NgayTra = "";
    }
    if (!record.TrangThai) {
      record.TrangThai = "Đang mượn";
    }
    if (record.MSNV === undefined) {
      record.MSNV = "";
    }
    if (!VALID_STATUSES.includes(record.TrangThai)) {
      throw new Error("Trạng thái phiếu mượn không hợp lệ!");
    }

    this.validateDates(record.NgayMuon, record.NgayTra);

    const docGia = await this.DocGia.findOne({ MaDocGia: record.MaDocGia });
    if (!docGia) {
      throw new Error(`Không tìm thấy độc giả có mã "${record.MaDocGia}"!`);
    }

    const sach = await this.Sach.findOne({ MaSach: record.MaSach });
    if (!sach) {
      throw new Error(`Không tìm thấy sách có mã "${record.MaSach}"!`);
    }

    if (record.MSNV) {
      const nv = await this.NhanVien.findOne({ MSNV: record.MSNV });
      if (!nv) {
        throw new Error(`Không tìm thấy nhân viên có mã "${record.MSNV}"!`);
      }
    }

    // Kiểm tra khóa chính phức hợp (MaDocGia, MaSach, NgayMuon)
    const duplicatePK = await this.MuonSach.findOne({
      MaDocGia: record.MaDocGia,
      MaSach: record.MaSach,
      NgayMuon: record.NgayMuon,
    });
    if (duplicatePK) {
      throw new Error(
        `Độc giả ${record.MaDocGia} đã có phiếu mượn sách "${sach.TenSach}" trong ngày ${record.NgayMuon}!`
      );
    }

    // Chặn mượn trùng cùng 1 đầu sách khi phiếu trước chưa trả
    if (record.TrangThai === "Đang mượn" || record.TrangThai === "Chờ duyệt") {
      const alreadyBorrowing = await this.MuonSach.findOne({
        MaDocGia: record.MaDocGia,
        MaSach: record.MaSach,
        TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
      });
      if (alreadyBorrowing) {
        throw new Error(
          `Độc giả ${record.MaDocGia} hiện đang mượn hoặc đã đăng ký mượn sách "${sach.TenSach}" chưa trả!`
        );
      }

      await this.checkBorrowEligibility(record.MaDocGia);

      if (Number(sach.SoQuyen) <= 0) {
        throw new Error(`Sách "${sach.TenSach}" hiện đã hết quyển trong kho!`);
      }
    }

    if (record.TrangThai === "Đang mượn") {
      await this.Sach.updateOne(
        { MaSach: record.MaSach },
        { $inc: { SoQuyen: -1 } }
      );
    }

    const insertResult = await this.MuonSach.insertOne(record);
    return await this.MuonSach.findOne({ _id: insertResult.insertedId });
  }

  async find(filter = {}) {
    const cursor = await this.MuonSach.find(filter).sort({ NgayMuon: -1, _id: -1 });
    return await cursor.toArray();
  }

  async findById(id) {
    return await this.MuonSach.findOne({
      _id: ObjectId.isValid(id) ? new ObjectId(id) : null,
    });
  }

  async update(id, payload) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const update = this.extractData(payload);
    const newMaDocGia = update.MaDocGia || existing.MaDocGia;
    const newMaSach = update.MaSach || existing.MaSach;
    const newNgayMuon = update.NgayMuon || existing.NgayMuon;
    let newNgayTra =
      update.NgayTra !== undefined ? update.NgayTra : existing.NgayTra;
    const oldStatus = existing.TrangThai;
    const newStatus = update.TrangThai || oldStatus;

    if (!VALID_STATUSES.includes(newStatus)) {
      throw new Error("Trạng thái phiếu mượn không hợp lệ!");
    }

    // Tự động điền ngày trả theo giờ địa phương nếu chuyển sang Đã trả mà chưa có ngày trả
    if (oldStatus !== "Đã trả" && newStatus === "Đã trả" && !newNgayTra) {
      const today = getLocalToday();
      newNgayTra = today >= newNgayMuon ? today : newNgayMuon;
      update.NgayTra = newNgayTra;
    }

    this.validateDates(newNgayMuon, newNgayTra);

    const docGia = await this.DocGia.findOne({ MaDocGia: newMaDocGia });
    if (!docGia) {
      throw new Error(`Không tìm thấy độc giả có mã "${newMaDocGia}"!`);
    }
    const targetBook = await this.Sach.findOne({ MaSach: newMaSach });
    if (!targetBook) {
      throw new Error(`Không tìm thấy sách có mã "${newMaSach}"!`);
    }

    if (update.MSNV) {
      const nv = await this.NhanVien.findOne({ MSNV: update.MSNV });
      if (!nv) {
        throw new Error(`Không tìm thấy nhân viên có mã "${update.MSNV}"!`);
      }
    }

    // Kiểm tra trùng khóa chính phức hợp với phiếu khác
    const duplicatePK = await this.MuonSach.findOne({
      _id: { $ne: existing._id },
      MaDocGia: newMaDocGia,
      MaSach: newMaSach,
      NgayMuon: newNgayMuon,
    });
    if (duplicatePK) {
      throw new Error(
        `Đã tồn tại phiếu mượn khác cho độc giả ${newMaDocGia}, sách ${newMaSach} vào ngày ${newNgayMuon}!`
      );
    }

    // Chặn mượn trùng cùng 1 đầu sách khi cập nhật sang trạng thái chưa trả
    if (newStatus === "Chờ duyệt" || newStatus === "Đang mượn") {
      const alreadyBorrowing = await this.MuonSach.findOne({
        _id: { $ne: existing._id },
        MaDocGia: newMaDocGia,
        MaSach: newMaSach,
        TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
      });
      if (alreadyBorrowing) {
        throw new Error(
          `Độc giả ${newMaDocGia} đã có phiếu mượn/chờ duyệt khác chưa trả cho sách "${targetBook.TenSach}"!`
        );
      }

      // Kiểm tra quá hạn & giới hạn lượt mượn khi kích hoạt lại phiếu hoặc duyệt mượn
      const isActivating =
        oldStatus === "Đã trả" || newMaDocGia !== existing.MaDocGia;
      const isApproving =
        oldStatus === "Chờ duyệt" && newStatus === "Đang mượn";
      if (isActivating) {
        await this.checkBorrowEligibility(newMaDocGia, existing._id, true);
      } else if (isApproving) {
        await this.checkBorrowEligibility(newMaDocGia, existing._id, false);
      }
    }

    // Đồng bộ số lượng kho sách (SoQuyen) cho mọi trường hợp
    const wasHolding = oldStatus === "Đang mượn";
    const willHold = newStatus === "Đang mượn";
    const oldMaSach = existing.MaSach;

    if (wasHolding && willHold && oldMaSach !== newMaSach) {
      if (Number(targetBook.SoQuyen) <= 0) {
        throw new Error(`Sách "${targetBook.TenSach}" đã hết quyển trong kho!`);
      }
      await this.Sach.updateOne({ MaSach: oldMaSach }, { $inc: { SoQuyen: 1 } });
      await this.Sach.updateOne({ MaSach: newMaSach }, { $inc: { SoQuyen: -1 } });
    } else if (!wasHolding && willHold) {
      if (Number(targetBook.SoQuyen) <= 0) {
        throw new Error(`Sách "${targetBook.TenSach}" đã hết quyển trong kho!`);
      }
      await this.Sach.updateOne({ MaSach: newMaSach }, { $inc: { SoQuyen: -1 } });
    } else if (wasHolding && !willHold) {
      await this.Sach.updateOne({ MaSach: oldMaSach }, { $inc: { SoQuyen: 1 } });
    } else if (
      !wasHolding &&
      newStatus === "Chờ duyệt" &&
      Number(targetBook.SoQuyen) <= 0
    ) {
      throw new Error(`Sách "${targetBook.TenSach}" đã hết quyển trong kho!`);
    }

    const result = await this.MuonSach.findOneAndUpdate(
      { _id: existing._id },
      { $set: update },
      { returnDocument: "after" }
    );
    return result.value || result;
  }

  async delete(id) {
    const existing = await this.findById(id);
    if (!existing) return null;

    if (existing.TrangThai === "Đang mượn") {
      await this.Sach.updateOne(
        { MaSach: existing.MaSach },
        { $inc: { SoQuyen: 1 } }
      );
    }

    const result = await this.MuonSach.findOneAndDelete({ _id: existing._id });
    return result.value || result;
  }

  async deleteAll() {
    const activeRecords = await this.MuonSach.find({
      TrangThai: "Đang mượn",
    }).toArray();

    for (const rec of activeRecords) {
      await this.Sach.updateOne(
        { MaSach: rec.MaSach },
        { $inc: { SoQuyen: 1 } }
      );
    }

    const result = await this.MuonSach.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = MuonSachService;
