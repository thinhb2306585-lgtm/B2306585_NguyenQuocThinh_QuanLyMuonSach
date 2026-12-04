const AUTH_KEY = "qlms_auth_user";

function decodeJwtExp(token) {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export default {
  isTokenExpired(auth) {
    if (!auth) return false;
    const expMs = auth.expiresAt || decodeJwtExp(auth.token);
    if (!expMs) return false;
    return Date.now() >= expMs;
  },
  getAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (this.isTokenExpired(parsed)) {
        localStorage.removeItem(AUTH_KEY);
        window.dispatchEvent(new Event("auth-changed"));
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },
  getToken() {
    const auth = this.getAuth();
    return auth?.token || "";
  },
  getRole() {
    const auth = this.getAuth();
    return auth?.role || "guest";
  },
  getUserId() {
    const auth = this.getAuth();
    if (!auth?.user) return "";
    return auth.role === "nhanvien"
      ? auth.user.MSNV || ""
      : auth.user.MaDocGia || "";
  },
  isStaff() {
    return this.getRole() === "nhanvien";
  },
  isAdmin() {
    const auth = this.getAuth();
    if (auth?.role !== "nhanvien") return false;
    return /(quản trị|admin)/i.test(String(auth?.user?.ChucVu || ""));
  },
  isDocGia() {
    return this.getRole() === "docgia";
  },
  setAuth(authData) {
    // Giữ nguyên JWT token & expiresAt khi người dùng chỉ cập nhật thông tin hồ sơ cá nhân
    let merged = { ...authData };
    if (!merged.token) {
      try {
        const raw = localStorage.getItem(AUTH_KEY);
        const current = raw ? JSON.parse(raw) : null;
        if (current?.token && !this.isTokenExpired(current)) {
          merged.token = current.token;
          merged.expiresAt = current.expiresAt;
        }
      } catch {
        // Bỏ qua nếu dữ liệu cũ lỗi định dạng
      }
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(merged));
    window.dispatchEvent(new Event("auth-changed"));
  },
  logout() {
    localStorage.removeItem(AUTH_KEY);
    window.dispatchEvent(new Event("auth-changed"));
  },
};
