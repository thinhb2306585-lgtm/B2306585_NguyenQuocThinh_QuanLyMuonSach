const { ObjectId } = require("mongodb");

class NhaXuatBanService {
  constructor(client) {
    this.NhaXuatBan = client.db().collection("NHAXUATBAN");
    this.Sach = client.db().collection("SACH");
  }

  extractData(payload) {
    const nxb = {
      MaNXB: payload.MaNXB?.trim(),
      TenNXB: payload.TenNXB?.trim(),
      DiaChi: payload.DiaChi?.trim(),
    };
    Object.keys(nxb).forEach(
      (key) => (nxb[key] === undefined || nxb[key] === "") && delete nxb[key]
    );
    return nxb;
  }

  async generateMaNXB() {
    const count = await this.NhaXuatBan.countDocuments();
    let idx = count + 1;
    while (true) {
      const code = `NXB${String(idx).padStart(3, "0")}`;
      const exists = await this.NhaXuatBan.findOne({ MaNXB: code });
      if (!exists) return code;
      idx++;
    }
  }

  async create(payload) {
    const nxb = this.extractData(payload);
    if (!nxb.TenNXB) {
      throw new Error("Tên nhà xuất bản không được để trống!");
    }
    if (!nxb.MaNXB) {
      nxb.MaNXB = await this.generateMaNXB();
    } else {
      const exists = await this.NhaXuatBan.findOne({ MaNXB: nxb.MaNXB });
      if (exists) {
        throw new Error(`Mã nhà xuất bản "${nxb.MaNXB}" đã tồn tại!`);
      }
    }

    const insertResult = await this.NhaXuatBan.insertOne(nxb);
    return await this.NhaXuatBan.findOne({ _id: insertResult.insertedId });
  }

  async find(filter = {}) {
    const cursor = await this.NhaXuatBan.find(filter).sort({ MaNXB: 1 });
    return await cursor.toArray();
  }

  async findById(id) {
    if (ObjectId.isValid(id)) {
      const doc = await this.NhaXuatBan.findOne({ _id: new ObjectId(id) });
      if (doc) return doc;
    }
    return await this.NhaXuatBan.findOne({ MaNXB: id });
  }

  async update(id, payload) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const update = this.extractData(payload);
    delete update.MaNXB; // Không cho sửa khóa chính MaNXB để tránh hỏng khóa ngoại

    const result = await this.NhaXuatBan.findOneAndUpdate(
      { _id: existing._id },
      { $set: update },
      { returnDocument: "after" }
    );
    return result.value || result;
  }

  async delete(id) {
    const existing = await this.findById(id);
    if (!existing) return null;

    // Kiểm tra ràng buộc khóa ngoại với bảng SACH
    const linkedBooks = await this.Sach.countDocuments({
      MaNXB: existing.MaNXB,
    });
    if (linkedBooks > 0) {
      throw new Error(
        `Không thể xóa Nhà xuất bản "${existing.TenNXB}" vì đang có ${linkedBooks} đầu sách tham chiếu đến NXB này!`
      );
    }

    const result = await this.NhaXuatBan.findOneAndDelete({
      _id: existing._id,
    });
    return result.value || result;
  }

  async deleteAll() {
    const linkedBooks = await this.Sach.countDocuments();
    if (linkedBooks > 0) {
      throw new Error(
        "Không thể xóa tất cả Nhà xuất bản khi vẫn còn sách đang tham chiếu!"
      );
    }
    const result = await this.NhaXuatBan.deleteMany({});
    return result.deletedCount;
  }
}

module.exports = NhaXuatBanService;
