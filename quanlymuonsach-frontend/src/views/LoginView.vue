<template>
  <div class="row justify-content-center mt-3 mb-4">
    <div class="col-md-7 col-lg-5">
      <div class="card overflow-hidden shadow-sm">
        <!-- Đầu thẻ Auth trang trọng -->
        <div class="auth-header text-center">
          <div class="auth-emblem mx-auto mb-2">
            <i class="fas fa-book-open"></i>
          </div>
          <h4 class="book-title-serif font-weight-bold text-white mb-1">
            Thư Viện Số CT449
          </h4>
          <p class="small mb-0" style="color: #cbd5e1">
            Hệ thống Quản lý Mượn Sách Trực Tuyến
          </p>
        </div>

        <div class="p-4">
          <!-- Chuyển đổi giữa Đăng nhập & Đăng ký Độc giả -->
          <div class="auth-mode-switch d-flex mb-4">
            <button
              type="button"
              class="mode-btn flex-fill"
              :class="{ active: mode === 'login' }"
              @click="switchMode('login')"
            >
              <i class="fas fa-sign-in-alt mr-1"></i> Đăng Nhập
            </button>
            <button
              type="button"
              class="mode-btn flex-fill"
              :class="{ active: mode === 'register' }"
              @click="switchMode('register')"
            >
              <i class="fas fa-user-plus mr-1"></i> Đăng Ký Độc Giả
            </button>
          </div>

          <div
            v-if="$route.query.reason === 'auth_required' && mode === 'login'"
            class="alert alert-warning py-2 small"
          >
            <i class="fas fa-info-circle mr-1"></i>Vui lòng đăng nhập để truy cập chức năng này.
          </div>
          <div
            v-if="$route.query.reason === 'session_expired' && mode === 'login'"
            class="alert alert-warning py-2 small"
          >
            <i class="fas fa-clock mr-1"></i>Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.
          </div>

          <!-- TAB ĐĂNG NHẬP -->
          <div v-if="mode === 'login'">
            <div class="row mb-3">
              <div class="col-6 pr-1">
                <div
                  class="role-card text-center"
                  :class="{ 'role-active-staff': loginType === 'nhanvien' }"
                  @click="switchRole('nhanvien')"
                >
                  <i class="fas fa-user-tie mb-1"></i>
                  <div class="font-weight-bold small">Nhân Viên</div>
                  <div class="role-sub">Mã MSNV</div>
                </div>
              </div>
              <div class="col-6 pl-1">
                <div
                  class="role-card text-center"
                  :class="{ 'role-active-reader': loginType === 'docgia' }"
                  @click="switchRole('docgia')"
                >
                  <i class="fas fa-user-graduate mb-1"></i>
                  <div class="font-weight-bold small">Độc Giả</div>
                  <div class="role-sub">Mã Độc Giả / SĐT</div>
                </div>
              </div>
            </div>

            <form @submit.prevent="handleLogin">
              <div class="form-group">
                <label>
                  {{
                    loginType === "nhanvien"
                      ? "Mã số nhân viên (MSNV) hoặc SĐT"
                      : "Mã độc giả (MaDocGia) hoặc SĐT"
                  }}
                </label>
                <input
                  v-model="username"
                  type="text"
                  class="form-control"
                  required
                  :placeholder="
                    loginType === 'nhanvien'
                      ? 'Nhập mã số nhân viên hoặc SĐT'
                      : 'Nhập mã độc giả hoặc SĐT'
                  "
                />
              </div>

              <div class="form-group mb-2">
                <div class="d-flex justify-content-between align-items-center">
                  <label class="mb-1">Mật khẩu (Password)</label>
                  <button
                    type="button"
                    class="btn btn-link btn-sm p-0 forgot-link"
                    @click="openForgotMode"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <input
                  v-model="password"
                  type="password"
                  class="form-control"
                  required
                  placeholder="Nhập mật khẩu"
                />
              </div>

              <div v-if="errorMessage" class="alert alert-danger py-2 small">
                <i class="fas fa-exclamation-circle mr-1"></i>{{ errorMessage }}
              </div>
              <div v-if="successMessage" class="alert alert-success py-2 small">
                <i class="fas fa-check-circle mr-1"></i>{{ successMessage }}
              </div>

              <button
                type="submit"
                class="btn btn-primary btn-block mt-3 py-2 font-weight-bold"
              >
                <i class="fas fa-sign-in-alt mr-1"></i> Đăng nhập vào hệ thống
              </button>
            </form>
          </div>

          <!-- TAB QUÊN MẬT KHẨU (XÁC MINH OTP 2 BƯỚC) -->
          <div v-else-if="mode === 'forgot'">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="font-weight-bold mb-0 text-dark">
                <i class="fas fa-key text-warning mr-1"></i> Khôi phục mật khẩu
              </h6>
              <button
                type="button"
                class="btn btn-link btn-sm p-0 text-muted"
                @click="switchMode('login')"
              >
                <i class="fas fa-arrow-left mr-1"></i>Quay lại đăng nhập
              </button>
            </div>

            <div class="row mb-3">
              <div class="col-6 pr-1">
                <div
                  class="role-card text-center"
                  :class="{ 'role-active-staff': forgotForm.role === 'nhanvien' }"
                  @click="switchForgotRole('nhanvien')"
                >
                  <i class="fas fa-user-tie mb-1"></i>
                  <div class="font-weight-bold small">Nhân Viên</div>
                  <div class="role-sub">MSNV + SĐT</div>
                </div>
              </div>
              <div class="col-6 pl-1">
                <div
                  class="role-card text-center"
                  :class="{ 'role-active-reader': forgotForm.role === 'docgia' }"
                  @click="switchForgotRole('docgia')"
                >
                  <i class="fas fa-user-graduate mb-1"></i>
                  <div class="font-weight-bold small">Độc Giả</div>
                  <div class="role-sub">Mã ĐG + SĐT</div>
                </div>
              </div>
            </div>

            <!-- Bước 1: Xác minh Mã số + SĐT để tạo OTP -->
            <form v-if="forgotStep === 1" @submit.prevent="handleRequestOtp">
              <div class="form-group">
                <label>
                  {{
                    forgotForm.role === "nhanvien"
                      ? "Mã số nhân viên (MSNV) (*)"
                      : "Mã độc giả (MaDocGia) (*)"
                  }}
                </label>
                <input
                  v-model="forgotForm.code"
                  type="text"
                  class="form-control"
                  required
                  :placeholder="
                    forgotForm.role === 'nhanvien'
                      ? 'Nhập mã số nhân viên'
                      : 'Nhập mã độc giả'
                  "
                />
              </div>

              <div class="form-group">
                <label>Số điện thoại đã đăng ký (*)</label>
                <input
                  v-model="forgotForm.phone"
                  type="tel"
                  class="form-control"
                  required
                  placeholder="Nhập số điện thoại đã đăng ký"
                />
              </div>

              <div v-if="errorMessage" class="alert alert-danger py-2 small">
                <i class="fas fa-exclamation-circle mr-1"></i>{{ errorMessage }}
              </div>

              <button
                type="submit"
                class="btn btn-primary btn-block mt-3 py-2 font-weight-bold"
              >
                <i class="fas fa-paper-plane mr-1"></i> Gửi mã xác nhận OTP
              </button>
            </form>

            <!-- Bước 2: Nhập mã OTP 6 số & Mật khẩu mới -->
            <form v-else @submit.prevent="handleResetPassword">
              <div class="otp-notice mb-3">
                <div class="small font-weight-bold text-primary mb-1">
                  <i class="fas fa-shield-alt mr-1"></i>Đã gửi mã xác nhận OTP (hiệu lực {{ forgotMeta.ttlMinutes }} phút)
                </div>
                <div class="small text-muted">
                  Tài khoản: <strong>{{ forgotForm.code }}</strong>. Vui lòng kiểm tra mã OTP gồm 6 chữ số tại <strong>Terminal Backend</strong> và nhập vào ô bên dưới.
                </div>
              </div>

              <div class="form-group">
                <label>Nhập mã OTP (6 chữ số) (*)</label>
                <input
                  v-model="forgotForm.otp"
                  type="text"
                  class="form-control"
                  required
                  maxlength="6"
                  placeholder="Nhập mã OTP 6 chữ số"
                />
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label>Mật khẩu mới (*)</label>
                  <input
                    v-model="forgotForm.newPassword"
                    type="password"
                    class="form-control"
                    required
                    minlength="3"
                    placeholder="Nhập mật khẩu mới"
                  />
                </div>
                <div class="form-group col-md-6">
                  <label>Nhập lại mật khẩu (*)</label>
                  <input
                    v-model="forgotForm.confirmPassword"
                    type="password"
                    class="form-control"
                    required
                    minlength="3"
                    placeholder="Xác nhận mật khẩu"
                  />
                </div>
              </div>

              <div v-if="errorMessage" class="alert alert-danger py-2 small">
                <i class="fas fa-exclamation-circle mr-1"></i>{{ errorMessage }}
              </div>

              <button
                type="submit"
                class="btn btn-success btn-block mt-2 py-2 font-weight-bold"
              >
                <i class="fas fa-check-circle mr-1"></i> Xác nhận đặt lại mật khẩu
              </button>
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm btn-block mt-2"
                @click="forgotStep = 1; errorMessage = ''"
              >
                <i class="fas fa-redo mr-1"></i> Yêu cầu mã OTP khác
              </button>
            </form>
          </div>

          <!-- TAB ĐĂNG KÝ ĐỘC GIẢ MỚI -->
          <div v-else>
            <form @submit.prevent="handleRegister">
              <div class="form-row">
                <div class="form-group col-md-7">
                  <label>Họ Lót (*)</label>
                  <input
                    v-model="regForm.HoLot"
                    type="text"
                    class="form-control"
                    required
                    placeholder="Nhập họ lót"
                  />
                </div>
                <div class="form-group col-md-5">
                  <label>Tên (*)</label>
                  <input
                    v-model="regForm.Ten"
                    type="text"
                    class="form-control"
                    required
                    placeholder="Nhập tên"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-md-7">
                  <label>Ngày Sinh (*)</label>
                  <input
                    v-model="regForm.NgaySinh"
                    type="date"
                    class="form-control"
                    required
                  />
                </div>
                <div class="form-group col-md-5">
                  <label>Phái (*)</label>
                  <select v-model="regForm.Phai" class="form-control" required>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label>Địa Chỉ (*)</label>
                <input
                  v-model="regForm.DiaChi"
                  type="text"
                  class="form-control"
                  required
                  placeholder="Nhập địa chỉ của bạn"
                />
              </div>

              <div class="form-row">
                <div class="form-group col-md-6">
                  <label>Số Điện Thoại (*)</label>
                  <input
                    v-model="regForm.DienThoai"
                    type="tel"
                    class="form-control"
                    required
                    pattern="(09|03|07|08|05)[0-9]{8}"
                    title="Số điện thoại gồm 10 chữ số (bắt đầu bằng 09, 03, 07, 08, 05)"
                    placeholder="Nhập số điện thoại"
                  />
                </div>
                <div class="form-group col-md-6">
                  <label>Mật Khẩu (*)</label>
                  <input
                    v-model="regForm.Password"
                    type="password"
                    class="form-control"
                    required
                    minlength="3"
                    placeholder="Nhập mật khẩu"
                  />
                </div>
              </div>

              <div v-if="errorMessage" class="alert alert-danger py-2 small">
                <i class="fas fa-exclamation-circle mr-1"></i>{{ errorMessage }}
              </div>

              <button
                type="submit"
                class="btn btn-success btn-block mt-3 py-2 font-weight-bold"
              >
                <i class="fas fa-user-plus mr-1"></i> Tạo tài khoản Độc giả
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import NhanVienService from "@/services/nhanvien.service";
import DocGiaService from "@/services/docgia.service";
import AuthService from "@/services/auth.service";

export default {
  data() {
    return {
      mode: "login",
      loginType: "nhanvien",
      username: "",
      password: "",
      errorMessage: "",
      successMessage: "",
      regForm: {
        HoLot: "",
        Ten: "",
        NgaySinh: "2004-01-01",
        Phai: "Nam",
        DiaChi: "",
        DienThoai: "",
        Password: "",
      },
      forgotStep: 1,
      forgotForm: {
        role: "docgia",
        code: "",
        phone: "",
        otp: "",
        newPassword: "",
        confirmPassword: "",
      },
      forgotMeta: {
        ttlMinutes: 5,
      },
    };
  },
  methods: {
    switchMode(m) {
      this.mode = m;
      this.errorMessage = "";
      this.successMessage = "";
    },
    openForgotMode() {
      this.mode = "forgot";
      this.forgotStep = 1;
      this.forgotForm = {
        role: this.loginType,
        code: "",
        phone: "",
        otp: "",
        newPassword: "",
        confirmPassword: "",
      };
      this.forgotMeta = { ttlMinutes: 5 };
      this.errorMessage = "";
      this.successMessage = "";
    },
    switchForgotRole(role) {
      this.forgotForm.role = role;
      this.forgotForm.code = "";
      this.forgotForm.phone = "";
      this.forgotForm.otp = "";
      this.forgotStep = 1;
      this.errorMessage = "";
    },
    async handleRequestOtp() {
      this.errorMessage = "";
      try {
        const res =
          this.forgotForm.role === "nhanvien"
            ? await NhanVienService.forgotPassword({
                msnv: this.forgotForm.code,
                soDienThoai: this.forgotForm.phone,
              })
            : await DocGiaService.forgotPassword({
                maDocGia: this.forgotForm.code,
                dienThoai: this.forgotForm.phone,
              });
        this.forgotMeta = {
          ttlMinutes: res.ttlMinutes || 5,
        };
        this.forgotForm.otp = "";
        this.forgotForm.newPassword = "";
        this.forgotForm.confirmPassword = "";
        this.forgotStep = 2;
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message ||
          "Không thể gửi mã xác nhận OTP!";
      }
    },
    async handleResetPassword() {
      this.errorMessage = "";
      if (this.forgotForm.newPassword !== this.forgotForm.confirmPassword) {
        this.errorMessage = "Mật khẩu xác nhận không khớp!";
        return;
      }
      try {
        const res =
          this.forgotForm.role === "nhanvien"
            ? await NhanVienService.resetPassword({
                msnv: this.forgotForm.code,
                otp: this.forgotForm.otp,
                newPassword: this.forgotForm.newPassword,
              })
            : await DocGiaService.resetPassword({
                maDocGia: this.forgotForm.code,
                otp: this.forgotForm.otp,
                newPassword: this.forgotForm.newPassword,
              });
        this.loginType = this.forgotForm.role;
        this.mode = "login";
        this.username = "";
        this.password = "";
        this.forgotStep = 1;
        this.successMessage =
          res.message ||
          "Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.";
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message || "Đặt lại mật khẩu thất bại!";
      }
    },
    switchRole(role) {
      this.loginType = role;
      this.username = "";
      this.password = "";
      this.errorMessage = "";
      this.successMessage = "";
    },
    async handleLogin() {
      this.errorMessage = "";
      this.successMessage = "";
      try {
        const res =
          this.loginType === "nhanvien"
            ? await NhanVienService.login({
                username: this.username,
                password: this.password,
              })
            : await DocGiaService.login({
                username: this.username,
                password: this.password,
              });
        AuthService.setAuth(res);

        const redirect = this.$route.query.redirect;
        if (redirect && typeof redirect === "string") {
          this.$router.push(redirect);
        } else {
          this.$router.push({ name: "trangchu" });
        }
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message || "Đăng nhập thất bại!";
      }
    },
    async handleRegister() {
      this.errorMessage = "";
      try {
        const created = await DocGiaService.create(this.regForm);
        this.mode = "login";
        this.loginType = "docgia";
        this.username = "";
        this.password = "";
        this.successMessage = `Đăng ký thành công! Mã độc giả của bạn là ${created.MaDocGia}. Vui lòng đăng nhập bằng Mã độc giả hoặc SĐT.`;
        this.regForm = {
          HoLot: "",
          Ten: "",
          NgaySinh: "2004-01-01",
          Phai: "Nam",
          DiaChi: "",
          DienThoai: "",
          Password: "",
        };
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message || "Đăng ký tài khoản thất bại!";
      }
    },
  },
};
</script>

<style scoped>
@import "@/assets/form.css";

.auth-header {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
  padding: 26px 20px;
}

.auth-emblem {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  box-shadow: 0 6px 16px rgba(245, 158, 11, 0.35);
}

.auth-mode-switch {
  background: #f1f5f9;
  border-radius: 10px;
  padding: 4px;
}

.mode-btn {
  border: none;
  background: transparent;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.86rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.18s ease;
}

.mode-btn.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.role-card {
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 10px 8px;
  cursor: pointer;
  color: #64748b;
  transition: all 0.18s ease;
}

.role-card:hover {
  border-color: #94a3b8;
  background: #f8fafc;
}

.role-card i {
  font-size: 1.2rem;
}

.role-sub {
  font-size: 0.7rem;
  color: #94a3b8;
}

.role-active-staff {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1e40af;
}

.role-active-reader {
  border-color: #0284c7;
  background: #f0f9ff;
  color: #075985;
}

.forgot-link {
  font-size: 0.8rem;
  font-weight: 600;
  color: #2563eb;
  text-decoration: none;
}

.forgot-link:hover {
  text-decoration: underline;
}

.otp-notice {
  background: #eff6ff;
  border: 1px dashed #93c5fd;
  border-radius: 10px;
  padding: 12px 14px;
}
</style>
