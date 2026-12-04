const { ObjectId } = require("mongodb");

class SachService {
  constructor(client) {
    this.Sach = client.db().collection("SACH");
    this.NhaXuatBan = client.db().collection("NHAXUATBAN");
    this.MuonSach = client.db().collection("THEODOIMUONSACH");
  }

  extractData(payload) {
    const sach = {
      MaSach: payload.MaSach?.trim(),
      TenSach: payload.TenSach?.trim(),
      DonGia:
        payload.DonGia !== undefined && payload.DonGia !== ""
          ? Number(payload.DonGia)
          : undefined,
      SoQuyen:
        payload.SoQuyen !== undefined && payload.SoQuyen !== ""
          ? Number(payload.SoQuyen)
          : undefined,
      NamXuatBan:
        payload.NamXuatBan !== undefined && payload.NamXuatBan !== ""
          ? Number(payload.NamXuatBan)
          : undefined,
      MaNXB: payload.MaNXB?.trim(),
      TacGia: (payload.TacGia ?? payload.NguonGoc)?.trim(),
      HinhAnh: payload.HinhAnh !== undefined ? String(payload.HinhAnh).trim() : undefined,
    };
    Object.keys(sach).forEach((key) => {
      if (key === "HinhAnh") {
        if (sach[key] === undefined) delete sach[key];
      } else if (
        sach[key] === undefined ||
        sach[key] === "" ||
        Number.isNaN(sach[key])
      ) {
        delete sach[key];
      }
    });
    return sach;
  }

  async validateFields(sach) {
    if (sach.DonGia !== undefined && sach.DonGia < 0) {
      throw new Error("Đơn giá không được là số âm!");
    }
    if (sach.SoQuyen !== undefined && sach.SoQuyen < 0) {
      throw new Error("Số quyển không được là số âm!");
    }
    if (
      sach.NamXuatBan !== undefined &&
      (sach.NamXuatBan < 1800 || sach.NamXuatBan > new Date().getFullYear() + 1)
    ) {
      throw new Error("Năm xuất bản không hợp lệ!");
    }
    if (sach.MaNXB) {
      const nxb = await this.NhaXuatBan.findOne({ MaNXB: sach.MaNXB });
      if (!nxb) {
        throw new Error(`Không tìm thấy Nhà xuất bản có mã "${sach.MaNXB}"!`);
      }
    }
  }

  async generateMaSach() {
    const count = await this.Sach.countDocuments();
    let idx = count + 1;
    while (true) {
      const code = `S${String(idx).padStart(3, "0")}`;
      const exists = await this.Sach.findOne({ MaSach: code });
      if (!exists) return code;
      idx++;
    }
  }

  async create(payload) {
    const sach = this.extractData(payload);
    if (!sach.TenSach) {
      throw new Error("Tên sách không được để trống!");
    }
    await this.validateFields(sach);

    if (!sach.MaSach) {
      sach.MaSach = await this.generateMaSach();
    } else {
      const exists = await this.Sach.findOne({ MaSach: sach.MaSach });
      if (exists) {
        throw new Error(`Mã sách "${sach.MaSach}" đã tồn tại!`);
      }
    }
    if (sach.SoQuyen === undefined) sach.SoQuyen = 1;
    if (sach.DonGia === undefined) sach.DonGia = 0;

    const insertResult = await this.Sach.insertOne(sach);
    return await this.Sach.findOne({ _id: insertResult.insertedId });
  }

  async find(filter = {}) {
    const cursor = await this.Sach.find(filter).sort({ MaSach: 1 });
    return await cursor.toArray();
  }

  async findByName(name) {
    return await this.find({
      TenSach: { $regex: new RegExp(name), $options: "i" },
    });
  }

  async findById(id) {
    if (ObjectId.isValid(id)) {
      const doc = await this.Sach.findOne({ _id: new ObjectId(id) });
      if (doc) return doc;
    }
    return await this.Sach.findOne({ MaSach: id });
  }

  async update(id, payload) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const update = this.extractData(payload);
    delete update.MaSach; // Giữ nguyên khóa chính MaSach
    await this.validateFields(update);

    const result = await this.Sach.findOneAndUpdate(
      { _id: existing._id },
      { $set: update },
      { returnDocument: "after" }
    );
    return result.value || result;
  }

  async delete(id) {
    const existing = await this.findById(id);
    if (!existing) return null;

    // Chặn xóa sách đang có phiếu mượn chưa hoàn tất
    const activeBorrows = await this.MuonSach.countDocuments({
      MaSach: existing.MaSach,
      TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (activeBorrows > 0) {
      throw new Error(
        `Không thể xóa sách "${existing.TenSach}" vì đang có ${activeBorrows} phiếu mượn/chờ duyệt chưa trả!`
      );
    }

    const result = await this.Sach.findOneAndDelete({ _id: existing._id });
    return result.value || result;
  }

  async deleteAll() {
    const activeBorrows = await this.MuonSach.countDocuments({
      TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (activeBorrows > 0) {
      throw new Error(
        "Không thể xóa tất cả sách khi vẫn còn phiếu đang mượn hoặc chờ duyệt!"
      );
    }
    const result = await this.Sach.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = SachService;
