const AUTH_KEY = "qlms_auth_user";

export default {
  getAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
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
    localStorage.setItem(AUTH_KEY, JSON.stringify(authData));
    window.dispatchEvent(new Event("auth-changed"));
  },
  logout() {
    localStorage.removeItem(AUTH_KEY);
    window.dispatchEvent(new Event("auth-changed"));
  },
};
