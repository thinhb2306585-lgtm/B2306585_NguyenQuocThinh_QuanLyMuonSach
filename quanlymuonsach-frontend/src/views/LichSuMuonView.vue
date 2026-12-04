<template>
  <div>
    <div class="card p-4">
      <ul class="nav nav-tabs mb-4">
        <li class="nav-item">
          <a
            href="#"
            class="nav-link font-weight-bold"
            :class="{ active: activeTab === 'history' }"
            @click.prevent="activeTab = 'history'"
          >
            <i class="fas fa-history mr-1"></i> Lịch Sử Mượn Sách ({{ list.length }})
          </a>
        </li>
        <li class="nav-item">
          <a
            href="#"
            class="nav-link font-weight-bold"
            :class="{ active: activeTab === 'profile' }"
            @click.prevent="activeTab = 'profile'"
          >
            <i class="fas fa-user-circle mr-1"></i> Hồ Sơ Cá Nhân
          </a>
        </li>
      </ul>

      <!-- TAB 1: LỊCH SỬ MƯỢN SÁCH -->
      <div v-if="activeTab === 'history'">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap">
          <div>
            <h4 class="mb-1">
              <i class="fas fa-book-reader text-info mr-2"></i>Lịch Sử Mượn Sách Của Tôi
            </h4>
            <small class="text-muted" v-if="user">
              Độc giả: <strong>{{ user.HoLot }} {{ user.Ten }} ({{ user.MaDocGia }})</strong> — SĐT: {{ user.DienThoai }}
            </small>
          </div>
          <div class="mt-2 mt-md-0">
            <button class="btn btn-sm btn-outline-primary mr-2" @click="loadData">
              <i class="fas fa-sync-alt"></i> Làm mới
            </button>
            <router-link :to="{ name: 'trangchu' }" class="btn btn-sm btn-primary">
              <i class="fas fa-book-medical"></i> Đăng ký mượn thêm sách
            </router-link>
          </div>
        </div>

        <div v-if="message" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ message }}
        </div>

        <div class="table-responsive">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th>Mã Sách</th>
                <th>Tên Sách</th>
                <th>Ngày Mượn</th>
                <th>Ngày Hẹn / Ngày Trả</th>
                <th>Trạng Thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in list"
                :key="item._id"
                :class="{ 'table-danger': isOverdue(item) }"
              >
                <td><strong>{{ item.MaSach }}</strong></td>
                <td>{{ getTenSach(item.MaSach) }}</td>
                <td>{{ item.NgayMuon }}</td>
                <td>{{ item.NgayTra || "Chưa hẹn" }}</td>
                <td>
                  <span
                    class="badge"
                    :class="{
                      'badge-warning': item.TrangThai === 'Chờ duyệt',
                      'badge-primary': item.TrangThai === 'Đang mượn' && !isOverdue(item),
                      'badge-danger': isOverdue(item),
                      'badge-success': item.TrangThai === 'Đã trả',
                    }"
                  >
                    {{ isOverdue(item) ? "Quá hạn trả" : item.TrangThai }}
                  </span>
                </td>
                <td>
                  <button
                    v-if="item.TrangThai === 'Chờ duyệt'"
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    @click="cancelRequest(item)"
                  >
                    <i class="fas fa-times"></i> Hủy yêu cầu
                  </button>
                  <span v-else class="text-muted small">---</span>
                </td>
              </tr>
              <tr v-if="list.length === 0">
                <td colspan="6" class="text-center text-muted py-4">
                  Bạn chưa có lịch sử mượn sách nào. Hãy ra trang Tra cứu để chọn sách muốn mượn!
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 2: HỒ SƠ CÁ NHÂN -->
      <div v-else style="max-width: 600px">
        <h4 class="mb-3">
          <i class="fas fa-user-edit text-primary mr-2"></i>Cập Nhật Thông Tin Cá Nhân
        </h4>

        <div v-if="profileMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ profileMessage }}
        </div>
        <div v-if="profileError" class="alert alert-danger py-2 small">
          <i class="fas fa-exclamation-triangle mr-1"></i>{{ profileError }}
        </div>

        <form @submit.prevent="saveProfile">
          <div class="form-group">
            <label>Mã Độc Giả</label>
            <input
              type="text"
              class="form-control"
              :value="profileForm.MaDocGia"
              disabled
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-7">
              <label>Họ Lót (*)</label>
              <input
                v-model="profileForm.HoLot"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-5">
              <label>Tên (*)</label>
              <input
                v-model="profileForm.Ten"
                type="text"
                class="form-control"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>Ngày Sinh (*)</label>
              <input
                v-model="profileForm.NgaySinh"
                type="date"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-6">
              <label>Phái (*)</label>
              <select v-model="profileForm.Phai" class="form-control" required>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Địa Chỉ (*)</label>
            <input
              v-model="profileForm.DiaChi"
              type="text"
              class="form-control"
              required
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>Điện Thoại (*)</label>
              <input
                v-model="profileForm.DienThoai"
                type="tel"
                class="form-control"
                required
                pattern="(09|03|07|08|05)[0-9]{8}"
                title="Số điện thoại gồm 10 chữ số (09, 03, 07, 08, 05)"
              />
            </div>
            <div class="form-group col-md-6">
              <label>Đổi Mật Khẩu (Để trống nếu không đổi)</label>
              <input
                v-model="profileForm.Password"
                type="password"
                class="form-control"
                placeholder="Nhập mật khẩu mới..."
              />
            </div>
          </div>

          <button type="submit" class="btn btn-primary mt-2">
            <i class="fas fa-save mr-1"></i> Lưu thay đổi hồ sơ
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import MuonSachService from "@/services/muonsach.service";
import SachService from "@/services/sach.service";
import DocGiaService from "@/services/docgia.service";
import AuthService from "@/services/auth.service";
import { getLocalToday } from "@/utils/date.util";

export default {
  data() {
    const user = AuthService.getAuth()?.user || {};
    return {
      activeTab: "history",
      list: [],
      sachList: [],
      user,
      message: "",
      profileMessage: "",
      profileError: "",
      profileForm: {
        MaDocGia: user.MaDocGia || "",
        HoLot: user.HoLot || "",
        Ten: user.Ten || "",
        NgaySinh: user.NgaySinh || "2004-01-01",
        Phai: user.Phai || "Nam",
        DiaChi: user.DiaChi || "",
        DienThoai: user.DienThoai || "",
        Password: "",
      },
    };
  },
  methods: {
    async loadData() {
      try {
        const requests = [MuonSachService.getAll(), SachService.getAll()];
        if (this.user?.MaDocGia) {
          requests.push(DocGiaService.get(this.user.MaDocGia));
        }
        const [borrows, sach, latestProfile] = await Promise.all(requests);
        this.list = borrows;
        this.sachList = sach;
        if (latestProfile) {
          this.user = latestProfile;
          this.profileForm = {
            MaDocGia: latestProfile.MaDocGia || "",
            HoLot: latestProfile.HoLot || "",
            Ten: latestProfile.Ten || "",
            NgaySinh: latestProfile.NgaySinh || "2004-01-01",
            Phai: latestProfile.Phai || "Nam",
            DiaChi: latestProfile.DiaChi || "",
            DienThoai: latestProfile.DienThoai || "",
            Password: "",
          };
          AuthService.setAuth({ role: "docgia", user: latestProfile });
        }
      } catch (error) {
        console.error(error);
      }
    },
    getTenSach(maSach) {
      const found = this.sachList.find((s) => s.MaSach === maSach);
      return found ? found.TenSach : maSach;
    },
    isOverdue(item) {
      if (item.TrangThai !== "Đang mượn" || !item.NgayTra) return false;
      return item.NgayTra < getLocalToday();
    },
    async cancelRequest(item) {
      if (
        confirm(
          `Bạn muốn hủy yêu cầu mượn cuốn "${this.getTenSach(item.MaSach)}"?`
        )
      ) {
        try {
          await MuonSachService.delete(item._id);
          this.message = "Đã hủy yêu cầu mượn sách thành công!";
          await this.loadData();
        } catch (error) {
          alert(
            error.response?.data?.message || "Không thể hủy yêu cầu mượn sách!"
          );
        }
      }
    },
    async saveProfile() {
      this.profileMessage = "";
      this.profileError = "";
      try {
        const payload = { ...this.profileForm };
        if (!payload.Password) {
          delete payload.Password;
        }
        const res = await DocGiaService.update(this.user.MaDocGia, payload);
        const updatedUser = res.document || { ...this.user, ...payload };
        this.user = updatedUser;
        this.profileForm.Password = "";
        AuthService.setAuth({ role: "docgia", user: updatedUser });
        this.profileMessage = "Đã cập nhật hồ sơ cá nhân thành công!";
      } catch (error) {
        this.profileError =
          error.response?.data?.message || "Không thể cập nhật hồ sơ!";
      }
    },
  },
  mounted() {
    this.loadData();
  },
};
</script>

<style scoped>
@import "@/assets/form.css";
</style>
