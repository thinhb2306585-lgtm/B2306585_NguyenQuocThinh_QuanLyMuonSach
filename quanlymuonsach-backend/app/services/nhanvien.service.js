const { ObjectId } = require("mongodb");
const {
  hashPassword,
  verifyPassword,
  isBcryptHash,
} = require("../utils/password.util");

class NhanVienService {
  constructor(client) {
    this.NhanVien = client.db().collection("NhanVien");
  }

  sanitize(doc) {
    if (!doc) return null;
    const { Password, ...safeDoc } = doc;
    return safeDoc;
  }

  extractData(payload) {
    const nv = {
      MSNV: payload.MSNV?.trim(),
      HoTenNV: payload.HoTenNV?.trim(),
      Password: payload.Password,
      ChucVu: payload.ChucVu?.trim(),
      DiaChi: payload.DiaChi?.trim(),
      SoDienThoai: payload.SoDienThoai?.trim(),
    };
    Object.keys(nv).forEach(
      (key) => (nv[key] === undefined || nv[key] === "") && delete nv[key]
    );
    return nv;
  }

  async generateMSNV() {
    const count = await this.NhanVien.countDocuments();
    let idx = count + 1;
    while (true) {
      const code = `NV${String(idx).padStart(3, "0")}`;
      const exists = await this.NhanVien.findOne({ MSNV: code });
      if (!exists) return code;
      idx++;
    }
  }

  async create(payload) {
    const nv = this.extractData(payload);
    if (!nv.HoTenNV) {
      throw new Error("Họ tên nhân viên không được để trống!");
    }

    if (!nv.MSNV) {
      nv.MSNV = await this.generateMSNV();
    } else {
      const exists = await this.NhanVien.findOne({ MSNV: nv.MSNV });
      if (exists) {
        throw new Error(`Mã số nhân viên "${nv.MSNV}" đã tồn tại!`);
      }
    }

    if (nv.SoDienThoai) {
      const phoneExists = await this.NhanVien.findOne({
        SoDienThoai: nv.SoDienThoai,
      });
      if (phoneExists) {
        throw new Error(
          `Số điện thoại "${nv.SoDienThoai}" đã thuộc về nhân viên khác!`
        );
      }
    }

    if (!nv.Password) {
      nv.Password = "123456";
    }
    nv.Password = await hashPassword(nv.Password);

    const insertResult = await this.NhanVien.insertOne(nv);
    const created = await this.NhanVien.findOne({
      _id: insertResult.insertedId,
    });
    return this.sanitize(created);
  }

  async find(filter = {}) {
    const cursor = await this.NhanVien.find(filter).sort({ MSNV: 1 });
    const docs = await cursor.toArray();
    return docs.map((d) => this.sanitize(d));
  }

  async findById(id) {
    let doc = null;
    if (ObjectId.isValid(id)) {
      doc = await this.NhanVien.findOne({ _id: new ObjectId(id) });
    }
    if (!doc) {
      doc = await this.NhanVien.findOne({ MSNV: id });
    }
    return doc;
  }

  async login(msnv, password) {
    const doc = await this.NhanVien.findOne({
      $or: [{ MSNV: msnv }, { SoDienThoai: msnv }],
    });
    if (!doc) return null;

    const ok = await verifyPassword(password, doc.Password);
    if (!ok) return null;

    // Tự động nâng cấp mật khẩu cũ chưa hash sang bcrypt
    if (!isBcryptHash(doc.Password) && typeof this.NhanVien.updateOne === "function") {
      const hashed = await hashPassword(password);
      await this.NhanVien.updateOne({ _id: doc._id }, { $set: { Password: hashed } });
    }
    return this.sanitize(doc);
  }

  async findByCodeAndPhone(msnv, soDienThoai) {
    return this.NhanVien.findOne({
      MSNV: String(msnv || "").trim(),
      SoDienThoai: String(soDienThoai || "").trim(),
    });
  }

  async resetPassword(msnv, newPassword) {
    const existing = await this.NhanVien.findOne({
      MSNV: String(msnv || "").trim(),
    });
    if (!existing) return null;

    const hashed = await hashPassword(newPassword);
    const result = await this.NhanVien.findOneAndUpdate(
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
    delete update.MSNV; // Không cho đổi khóa chính MSNV

    if (update.Password) {
      update.Password = await hashPassword(update.Password);
    }

    if (update.SoDienThoai && update.SoDienThoai !== existing.SoDienThoai) {
      const phoneExists = await this.NhanVien.findOne({
        SoDienThoai: update.SoDienThoai,
        _id: { $ne: existing._id },
      });
      if (phoneExists) {
        throw new Error(
          `Số điện thoại "${update.SoDienThoai}" đã thuộc về nhân viên khác!`
        );
      }
    }

    // Không cho hạ quyền Quản trị viên cuối cùng
    const isCurrentlyAdmin = /(quản trị|admin)/i.test(String(existing.ChucVu || ""));
    if (
      isCurrentlyAdmin &&
      update.ChucVu !== undefined &&
      !/(quản trị|admin)/i.test(String(update.ChucVu || ""))
    ) {
      const allStaff = await (await this.NhanVien.find({})).toArray();
      const otherAdmins = allStaff.filter(
        (s) =>
          s.MSNV !== existing.MSNV &&
          /(quản trị|admin)/i.test(String(s.ChucVu || ""))
      );
      if (otherAdmins.length === 0) {
        throw new Error(
          "Không thể hạ chức vụ của Quản trị viên cuối cùng trong hệ thống!"
        );
      }
    }

    const result = await this.NhanVien.findOneAndUpdate(
      { _id: existing._id },
      { $set: update },
      { returnDocument: "after" }
    );
    return this.sanitize(result.value || result);
  }

  async delete(id, currentUserId = "") {
    const existing = await this.findById(id);
    if (!existing) return null;

    if (currentUserId && existing.MSNV === currentUserId) {
      throw new Error("Bạn không thể xóa chính tài khoản đang đăng nhập!");
    }

    const total = await this.NhanVien.countDocuments();
    if (total <= 1) {
      throw new Error(
        "Không thể xóa nhân viên cuối cùng của hệ thống quản trị!"
      );
    }

    const result = await this.NhanVien.findOneAndDelete({ _id: existing._id });
    return this.sanitize(result.value || result);
  }

  async deleteAll() {
    throw new Error(
      "Không được phép xóa toàn bộ danh sách Nhân viên quản trị!"
    );
  }
}

module.exports = NhanVienService;
