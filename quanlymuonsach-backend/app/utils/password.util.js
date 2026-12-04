const bcrypt = require("bcryptjs");

const SALT_ROUNDS = 10;
const BCRYPT_REGEX = /^\$2[aby]\$\d{2}\$/;

function isBcryptHash(value) {
  return typeof value === "string" && BCRYPT_REGEX.test(value);
}

async function hashPassword(plainPassword) {
  const raw = String(plainPassword ?? "");
  if (!raw) return raw;
  if (isBcryptHash(raw)) return raw;
  return bcrypt.hash(raw, SALT_ROUNDS);
}

async function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  const raw = String(plainPassword);
  const stored = String(storedPassword);
  if (isBcryptHash(stored)) {
    return bcrypt.compare(raw, stored);
  }
  // Tương thích ngược với dữ liệu cũ chưa hash trước khi nâng cấp
  return raw === stored;
}

/**
 * Tự động nâng cấp các mật khẩu dạng plaintext cũ trong MongoDB sang bcrypt hash
 * mà không ảnh hưởng đến dữ liệu sách, ảnh bìa hay phiếu mượn hiện có.
 */
async function migratePlaintextPasswords(client) {
  const db = client.db();
  for (const colName of ["DOCGIA", "NhanVien"]) {
    const col = db.collection(colName);
    const docs = await (await col.find({})).toArray();
    let migrated = 0;
    for (const doc of docs) {
      if (doc.Password && !isBcryptHash(doc.Password)) {
        const hashed = await hashPassword(doc.Password);
        await col.updateOne({ _id: doc._id }, { $set: { Password: hashed } });
        migrated++;
      }
    }
    if (migrated > 0) {
      console.log(
        `Đã tự động mã hóa bcrypt cho ${migrated} tài khoản trong bảng ${colName}.`
      );
    }
  }
}

module.exports = {
  isBcryptHash,
  hashPassword,
  verifyPassword,
  migratePlaintextPasswords,
};
