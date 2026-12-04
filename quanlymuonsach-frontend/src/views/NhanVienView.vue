<template>
  <div class="row">
    <div class="col-md-7">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">
            <i class="fas fa-user-tie text-dark mr-2"></i>Quản lý Nhân Viên (NhanVien)
          </h4>
          <span class="badge badge-dark p-2">Tổng: {{ filteredList.length }} nhân viên</span>
        </div>

        <InputSearch
          v-model="searchText"
          placeholder="Tìm theo MSNV, Họ tên, Chức vụ, Số điện thoại..."
        />
        <small class="text-muted mt-1 d-block">
          <i class="fas fa-hand-pointer mr-1"></i>Nhấp vào một dòng nhân viên bên dưới để chỉnh sửa hoặc xóa.
        </small>

        <div class="table-responsive mt-2">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th>MSNV</th>
                <th>Họ Tên NV</th>
                <th>Chức Vụ</th>
                <th>Địa Chỉ</th>
                <th>Số Điện Thoại</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item._id"
                :class="{ 'table-secondary font-weight-bold': item._id === editingId }"
                style="cursor: pointer"
                @click="selectItem(item)"
              >
                <td><strong>{{ item.MSNV }}</strong></td>
                <td>{{ item.HoTenNV }}</td>
                <td><span class="badge badge-info">{{ item.ChucVu }}</span></td>
                <td>{{ item.DiaChi }}</td>
                <td>{{ item.SoDienThoai }}</td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="5" class="text-center text-muted py-3">
                  Không có nhân viên nào.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-3 d-flex justify-content-between">
          <button type="button" class="btn btn-sm btn-primary" @click="refreshList">
            <i class="fas fa-redo"></i> Làm mới
          </button>
          <button type="button" class="btn btn-sm btn-success" @click="startNewForm">
            <i class="fas fa-plus"></i> Thêm nhân viên
          </button>
        </div>
      </div>
    </div>

    <div class="col-md-5">
      <div
        class="card p-4 sticky-form-card"
        :class="[
          isEditing ? 'border-warning' : 'border-success',
          { 'highlight-pulse': pulseForm },
        ]"
      >
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 class="mb-0">
            <i
              class="fas mr-2"
              :class="isEditing ? 'fa-user-cog text-warning' : 'fa-user-plus text-success'"
            ></i>
            {{ isEditing ? `Hiệu chỉnh Nhân viên` : "Thêm Nhân Viên Mới" }}
          </h4>
          <span
            class="badge"
            :class="isEditing ? 'badge-warning' : 'badge-success'"
          >
            {{ isEditing ? `Đang chọn: ${form.MSNV}` : "Chế độ: Tạo mới" }}
          </span>
        </div>

        <div v-if="statusMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ statusMessage }}
        </div>

        <form @submit.prevent="saveNhanVien">
          <div class="form-group">
            <label>Mã Số Nhân Viên (MSNV - Để trống tự sinh)</label>
            <input
              v-model="form.MSNV"
              type="text"
              class="form-control"
              placeholder="Tự động sinh (Ví dụ: NV003)"
              :disabled="isEditing"
            />
          </div>

          <div class="form-group">
            <label>Họ Tên Nhân Viên (HoTenNV) (*)</label>
            <input
              ref="mainInput"
              v-model="form.HoTenNV"
              type="text"
              class="form-control"
              required
              placeholder="Nhập họ tên nhân viên"
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>
                Mật Khẩu (Password) {{ isEditing ? "(Để trống nếu không đổi)" : "(*)" }}
              </label>
              <input
                v-model="form.Password"
                type="password"
                class="form-control"
                :required="!isEditing"
                :placeholder="isEditing ? 'Giữ nguyên mật khẩu cũ' : 'Nhập mật khẩu'"
              />
            </div>
            <div class="form-group col-md-6">
              <label>Chức Vụ (ChucVu) (*)</label>
              <input
                v-model="form.ChucVu"
                type="text"
                class="form-control"
                required
                placeholder="Ví dụ: Thủ thư"
              />
            </div>
          </div>

          <div class="form-group">
            <label>Địa Chỉ (DiaChi) (*)</label>
            <input
              v-model="form.DiaChi"
              type="text"
              class="form-control"
              required
              placeholder="Nhập địa chỉ"
            />
          </div>

          <div class="form-group">
            <label>Số Điện Thoại (SoDienThoai) (*)</label>
            <input
              v-model="form.SoDienThoai"
              type="tel"
              class="form-control"
              required
              pattern="(09|03|07|08|05)[0-9]{8}"
              title="Số điện thoại gồm 10 chữ số"
              placeholder="Ví dụ: 0962788899"
            />
          </div>

          <div class="mt-3 d-flex flex-wrap">
            <button type="submit" class="btn btn-primary mr-2 mb-2">
              <i class="fas fa-save"></i> {{ isEditing ? "Lưu cập nhật" : "Lưu nhân viên mới" }}
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-danger mr-2 mb-2"
              :disabled="form.MSNV === currentUserId"
              :title="
                form.MSNV === currentUserId
                  ? 'Không thể xóa chính tài khoản đang đăng nhập'
                  : 'Xóa nhân viên'
              "
              @click="deleteNhanVien"
            >
              <i class="fas fa-trash-alt"></i> Xóa
            </button>
            <button
              type="button"
              class="btn btn-secondary mb-2"
              @click="startNewForm"
            >
              Làm trống
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import InputSearch from "@/components/InputSearch.vue";
import NhanVienService from "@/services/nhanvien.service";
import AuthService from "@/services/auth.service";

export default {
  components: { InputSearch },
  data() {
    return {
      list: [],
      searchText: "",
      isEditing: false,
      editingId: null,
      pulseForm: false,
      statusMessage: "",
      currentUserId: AuthService.getUserId(),
      form: this.getEmptyForm(),
    };
  },
  computed: {
    filteredList() {
      if (!this.searchText) return this.list;
      const q = this.searchText.toLowerCase();
      return this.list.filter((item) =>
        [
          item.MSNV,
          item.HoTenNV,
          item.ChucVu,
          item.DiaChi,
          item.SoDienThoai,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    },
  },
  methods: {
    triggerPulse() {
      this.pulseForm = false;
      this.$nextTick(() => {
        this.pulseForm = true;
        if (this.$refs.mainInput) {
          this.$refs.mainInput.focus();
        }
      });
    },
    getEmptyForm() {
      return {
        MSNV: "",
        HoTenNV: "",
        Password: "",
        ChucVu: "Thủ thư",
        DiaChi: "",
        SoDienThoai: "",
      };
    },
    async retrieveData() {
      try {
        this.list = await NhanVienService.getAll();
      } catch (error) {
        console.error(error);
        this.$emit("api-error");
      }
    },
    refreshList() {
      this.statusMessage = "";
      this.searchText = "";
      this.retrieveData();
      this.initAddForm();
    },
    initAddForm() {
      this.isEditing = false;
      this.editingId = null;
      this.form = this.getEmptyForm();
    },
    startNewForm() {
      this.statusMessage = "";
      this.initAddForm();
      this.triggerPulse();
    },
    selectItem(item) {
      this.statusMessage = "";
      this.isEditing = true;
      this.editingId = item._id;
      this.form = {
        MSNV: item.MSNV,
        HoTenNV: item.HoTenNV,
        Password: "",
        ChucVu: item.ChucVu,
        DiaChi: item.DiaChi,
        SoDienThoai: item.SoDienThoai,
      };
      this.triggerPulse();
    },
    async saveNhanVien() {
      try {
        const payload = { ...this.form };
        if (this.isEditing && !payload.Password) {
          delete payload.Password;
        }
        if (this.isEditing && this.editingId) {
          const res = await NhanVienService.update(this.editingId, payload);
          this.statusMessage = `Đã cập nhật nhân viên "${this.form.HoTenNV}"!`;
          // Đồng bộ lại tên hiển thị trên thanh Header nếu nhân viên tự sửa thông tin chính mình
          if (this.form.MSNV === this.currentUserId && res.document) {
            AuthService.setAuth({ role: "nhanvien", user: res.document });
          }
        } else {
          const created = await NhanVienService.create(payload);
          this.statusMessage = `Đã thêm nhân viên mới "${created.HoTenNV || this.form.HoTenNV}"!`;
        }
        await this.retrieveData();
        this.initAddForm();
      } catch (error) {
        alert(error.response?.data?.message || "Lỗi khi lưu nhân viên!");
      }
    },
    async deleteNhanVien() {
      if (!this.editingId) return;
      if (confirm(`Bạn muốn xóa nhân viên "${this.form.HoTenNV}"?`)) {
        try {
          await NhanVienService.delete(this.editingId);
          this.statusMessage = "Đã xóa nhân viên!";
          await this.retrieveData();
          this.initAddForm();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa nhân viên!");
        }
      }
    },
  },
  mounted() {
    this.retrieveData();
  },
};
</script>

<style scoped>
@import "@/assets/form.css";
</style>
