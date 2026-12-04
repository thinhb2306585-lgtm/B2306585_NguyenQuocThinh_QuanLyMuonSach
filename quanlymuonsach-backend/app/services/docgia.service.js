const { ObjectId } = require("mongodb");
const {
  hashPassword,
  verifyPassword,
  isBcryptHash,
} = require("../utils/password.util");

class DocGiaService {
  constructor(client) {
    this.DocGia = client.db().collection("DOCGIA");
    this.MuonSach = client.db().collection("THEODOIMUONSACH");
  }

  sanitize(doc) {
    if (!doc) return null;
    const { Password, ...safeDoc } = doc;
    return safeDoc;
  }

  extractData(payload) {
    const docgia = {
      MaDocGia: payload.MaDocGia?.trim(),
      HoLot: payload.HoLot?.trim(),
      Ten: payload.Ten?.trim(),
      NgaySinh: payload.NgaySinh,
      Phai: payload.Phai,
      DiaChi: payload.DiaChi?.trim(),
      DienThoai: payload.DienThoai?.trim(),
      Password: payload.Password,
    };
    Object.keys(docgia).forEach(
      (key) =>
        (docgia[key] === undefined || docgia[key] === "") && delete docgia[key]
    );
    return docgia;
  }

  async generateMaDocGia() {
    const count = await this.DocGia.countDocuments();
    let idx = count + 1;
    while (true) {
      const code = `DG${String(idx).padStart(3, "0")}`;
      const exists = await this.DocGia.findOne({ MaDocGia: code });
      if (!exists) return code;
      idx++;
    }
  }

  async create(payload) {
    const docgia = this.extractData(payload);
    if (!docgia.Ten) {
      throw new Error("Tên độc giả không được để trống!");
    }

    if (!docgia.MaDocGia) {
      docgia.MaDocGia = await this.generateMaDocGia();
    } else {
      const exists = await this.DocGia.findOne({ MaDocGia: docgia.MaDocGia });
      if (exists) {
        throw new Error(`Mã độc giả "${docgia.MaDocGia}" đã tồn tại!`);
      }
    }

    if (docgia.DienThoai) {
      const phoneExists = await this.DocGia.findOne({
        DienThoai: docgia.DienThoai,
      });
      if (phoneExists) {
        throw new Error(
          `Số điện thoại "${docgia.DienThoai}" đã được đăng ký bởi độc giả khác!`
        );
      }
    }

    if (!docgia.Password) {
      docgia.Password = "123456";
    }
    docgia.Password = await hashPassword(docgia.Password);

    const insertResult = await this.DocGia.insertOne(docgia);
    const created = await this.DocGia.findOne({ _id: insertResult.insertedId });
    return this.sanitize(created);
  }

  async find(filter = {}) {
    const cursor = await this.DocGia.find(filter).sort({ MaDocGia: 1 });
    const docs = await cursor.toArray();
    return docs.map((d) => this.sanitize(d));
  }

  async findById(id) {
    let doc = null;
    if (ObjectId.isValid(id)) {
      doc = await this.DocGia.findOne({ _id: new ObjectId(id) });
    }
    if (!doc) {
      doc = await this.DocGia.findOne({ MaDocGia: id });
    }
    return doc;
  }

  async login(identifier, password) {
    const doc = await this.DocGia.findOne({
      $or: [{ MaDocGia: identifier }, { DienThoai: identifier }],
    });
    if (!doc) return null;

    const ok = await verifyPassword(password, doc.Password);
    if (!ok) return null;

    // Tự động nâng cấp mật khẩu cũ chưa hash sang bcrypt
    if (!isBcryptHash(doc.Password) && typeof this.DocGia.updateOne === "function") {
      const hashed = await hashPassword(password);
      await this.DocGia.updateOne({ _id: doc._id }, { $set: { Password: hashed } });
    }
    return this.sanitize(doc);
  }

  async findByCodeAndPhone(maDocGia, dienThoai) {
    return this.DocGia.findOne({
      MaDocGia: String(maDocGia || "").trim(),
      DienThoai: String(dienThoai || "").trim(),
    });
  }

  async resetPassword(maDocGia, newPassword) {
    const existing = await this.DocGia.findOne({
      MaDocGia: String(maDocGia || "").trim(),
    });
    if (!existing) return null;

    const hashed = await hashPassword(newPassword);
    const result = await this.DocGia.findOneAndUpdate(
      { _id: existing._id },
      { $set: { Password: hashed } },
      { returnDocument: "after" }
    );
    return this.sanitize(result.value || result);
  }

  async update(id, payload) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const update = this.extractData(payload);
    delete update.MaDocGia; // Không cho đổi khóa chính

    if (update.Password) {
      update.Password = await hashPassword(update.Password);
    }

    if (update.DienThoai && update.DienThoai !== existing.DienThoai) {
      const phoneExists = await this.DocGia.findOne({
        DienThoai: update.DienThoai,
        _id: { $ne: existing._id },
      });
      if (phoneExists) {
        throw new Error(
          `Số điện thoại "${update.DienThoai}" đã thuộc về độc giả khác!`
        );
      }
    }

    const result = await this.DocGia.findOneAndUpdate(
      { _id: existing._id },
      { $set: update },
      { returnDocument: "after" }
    );
    return this.sanitize(result.value || result);
  }

  async delete(id) {
    const existing = await this.findById(id);
    if (!existing) return null;

    // Chặn xóa độc giả đang có sách chưa trả
    const activeBorrows = await this.MuonSach.countDocuments({
      MaDocGia: existing.MaDocGia,
      TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (activeBorrows > 0) {
      throw new Error(
        `Không thể xóa độc giả "${existing.HoLot || ""} ${existing.Ten}" vì đang có ${activeBorrows} phiếu mượn chưa trả!`
      );
    }

    const result = await this.DocGia.findOneAndDelete({ _id: existing._id });
    return this.sanitize(result.value || result);
  }

  async deleteAll() {
    const activeBorrows = await this.MuonSach.countDocuments({
      TrangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (activeBorrows > 0) {
      throw new Error(
        "Không thể xóa tất cả độc giả khi vẫn còn phiếu đang mượn hoặc chờ duyệt!"
      );
    }
    const result = await this.DocGia.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = DocGiaService;
