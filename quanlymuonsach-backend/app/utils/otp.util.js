const crypto = require("crypto");

const OTP_TTL_MS = 5 * 60 * 1000; // 5 phút
const MAX_ATTEMPTS = 5;
const otpStore = new Map();

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function makeKey(role, accountId) {
  return `${role}:${String(accountId).trim().toUpperCase()}`;
}

function createOtp(role, accountId) {
  const otp = String(crypto.randomInt(100000, 1000000));
  const expiresAt = Date.now() + OTP_TTL_MS;
  otpStore.set(makeKey(role, accountId), {
    codeHash: hashOtp(otp),
    expiresAt,
    attempts: 0,
  });
  return {
    otp,
    expiresAt,
    ttlMinutes: Math.round(OTP_TTL_MS / 60000),
  };
}

function verifyAndConsumeOtp(role, accountId, otpInput) {
  const key = makeKey(role, accountId);
  const entry = otpStore.get(key);
  if (!entry) {
    throw new Error(
      "Không tìm thấy mã xác nhận OTP hoặc mã đã hết hạn. Vui lòng yêu cầu gửi lại mã!"
    );
  }
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    throw new Error("Mã xác nhận OTP đã hết hạn (quá 5 phút). Vui lòng yêu cầu mã mới!");
  }
  if (entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    throw new Error("Bạn đã nhập sai mã OTP quá 5 lần. Vui lòng yêu cầu mã mới!");
  }

  const inputHash = hashOtp(String(otpInput || "").trim());
  const a = Buffer.from(entry.codeHash, "hex");
  const b = Buffer.from(inputHash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    entry.attempts += 1;
    const remaining = MAX_ATTEMPTS - entry.attempts;
    if (remaining <= 0) {
      otpStore.delete(key);
      throw new Error("Mã OTP không đúng (đã hết số lần thử). Vui lòng yêu cầu mã mới!");
    }
    throw new Error(`Mã xác nhận OTP không chính xác! (Còn ${remaining} lần thử)`);
  }

  // Dùng 1 lần duy nhất rồi xóa ngay
  otpStore.delete(key);
  return true;
}

module.exports = {
  createOtp,
  verifyAndConsumeOtp,
};
