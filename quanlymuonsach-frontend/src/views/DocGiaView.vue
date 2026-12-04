<template>
  <div class="row">
    <div class="col-md-7">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">
            <i class="fas fa-users text-info mr-2"></i>Quản lý Độc Giả (DOCGIA)
          </h4>
          <span class="badge badge-info p-2">Tổng: {{ filteredList.length }} độc giả</span>
        </div>

        <InputSearch
          v-model="searchText"
          placeholder="Tìm theo Mã ĐG, Họ tên, SĐT, Địa chỉ..."
        />
        <small class="text-muted mt-1 d-block">
          <i class="fas fa-hand-pointer mr-1"></i>Nhấp vào một độc giả để chỉnh sửa thông tin hoặc xem lịch sử mượn sách.
        </small>

        <div class="table-responsive mt-2">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th>Mã ĐG</th>
                <th>Họ Lót</th>
                <th>Tên</th>
                <th>Ngày Sinh</th>
                <th>Phái</th>
                <th>Địa Chỉ</th>
                <th>Điện Thoại</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item._id"
                :class="{ 'table-info font-weight-bold': item._id === editingId }"
                style="cursor: pointer"
                @click="selectItem(item)"
              >
                <td><strong>{{ item.MaDocGia }}</strong></td>
                <td>{{ item.HoLot }}</td>
                <td><strong>{{ item.Ten }}</strong></td>
                <td>{{ item.NgaySinh }}</td>
                <td>{{ item.Phai }}</td>
                <td>{{ item.DiaChi }}</td>
                <td>{{ item.DienThoai }}</td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="7" class="text-center text-muted py-3">
                  Không có dữ liệu độc giả nào.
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
            <i class="fas fa-plus"></i> Thêm độc giả mới
          </button>
          <button type="button" class="btn btn-sm btn-danger" @click="removeAll">
            <i class="fas fa-trash"></i> Xóa tất cả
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
              :class="isEditing ? 'fa-user-edit text-warning' : 'fa-user-plus text-success'"
            ></i>
            {{ isEditing ? `Hiệu chỉnh Độc giả` : "Thêm Độc Giả Mới" }}
          </h4>
          <span
            class="badge"
            :class="isEditing ? 'badge-warning' : 'badge-success'"
          >
            {{ isEditing ? `Đang chọn: ${form.MaDocGia}` : "Chế độ: Tạo mới" }}
          </span>
        </div>

        <div v-if="statusMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ statusMessage }}
        </div>

        <form @submit.prevent="saveDocGia">
          <div class="form-group">
            <label>Mã Độc Giả (MaDocGia - Để trống tự sinh)</label>
            <input
              v-model="form.MaDocGia"
              type="text"
              class="form-control"
              placeholder="Tự động sinh (Ví dụ: DG004)"
              :disabled="isEditing"
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-7">
              <label>Họ Lót (HoLot) (*)</label>
              <input
                ref="mainInput"
                v-model="form.HoLot"
                type="text"
                class="form-control"
                required
                placeholder="Ví dụ: Nguyễn Văn"
              />
            </div>
            <div class="form-group col-md-5">
              <label>Tên (Ten) (*)</label>
              <input
                v-model="form.Ten"
                type="text"
                class="form-control"
                required
                placeholder="Ví dụ: An"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col-md-7">
              <label>Ngày Sinh (NgaySinh) (*)</label>
              <input
                v-model="form.NgaySinh"
                type="date"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-5">
              <label>Phái (Phai) (*)</label>
              <select v-model="form.Phai" class="form-control" required>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Địa Chỉ (DiaChi) (*)</label>
            <input
              v-model="form.DiaChi"
              type="text"
              class="form-control"
              required
              placeholder="Nhập địa chỉ độc giả"
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>Điện Thoại (DienThoai) (*)</label>
              <input
                v-model="form.DienThoai"
                type="tel"
                class="form-control"
                required
                pattern="(09|03|07|08|05)[0-9]{8}"
                title="Số điện thoại gồm 10 chữ số (09, 03, 07, 08, 05)"
                placeholder="Ví dụ: 0901234567"
              />
            </div>
            <div class="form-group col-md-6">
              <label>
                Mật khẩu {{ isEditing ? "(Trống = giữ nguyên)" : "(Mặc định: 123456)" }}
              </label>
              <input
                v-model="form.Password"
                type="password"
                class="form-control"
                :placeholder="isEditing ? 'Giữ nguyên mật khẩu' : 'Mặc định 123456'"
              />
            </div>
          </div>

          <div class="mt-3 d-flex flex-wrap">
            <button type="submit" class="btn btn-primary mr-2 mb-2">
              <i class="fas fa-save"></i> {{ isEditing ? "Lưu cập nhật" : "Lưu độc giả mới" }}
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-danger mr-2 mb-2"
              @click="deleteDocGia"
            >
              <i class="fas fa-trash-alt"></i> Xóa
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-info mr-2 mb-2"
              @click="viewBorrowHistory"
            >
              <i class="fas fa-history"></i> Xem phiếu mượn của ĐG này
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
import DocGiaService from "@/services/docgia.service";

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
      form: this.getEmptyForm(),
    };
  },
  computed: {
    filteredList() {
      if (!this.searchText) return this.list;
      const q = this.searchText.toLowerCase();
      return this.list.filter((item) =>
        [
          item.MaDocGia,
          item.HoLot,
          item.Ten,
          item.DiaChi,
          item.DienThoai,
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
        MaDocGia: "",
        HoLot: "",
        Ten: "",
        NgaySinh: "2004-01-01",
        Phai: "Nam",
        DiaChi: "",
        DienThoai: "",
        Password: "",
      };
    },
    async retrieveData() {
      try {
        this.list = await DocGiaService.getAll();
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
        MaDocGia: item.MaDocGia,
        HoLot: item.HoLot,
        Ten: item.Ten,
        NgaySinh: item.NgaySinh,
        Phai: item.Phai,
        DiaChi: item.DiaChi,
        DienThoai: item.DienThoai,
        Password: "",
      };
      this.triggerPulse();
    },
    viewBorrowHistory() {
      this.$router.push({
        name: "muonsach.list",
        query: { docgia: this.form.MaDocGia },
      });
    },
    async saveDocGia() {
      try {
        const payload = { ...this.form };
        if (this.isEditing && !payload.Password) {
          delete payload.Password;
        }
        if (this.isEditing && this.editingId) {
          await DocGiaService.update(this.editingId, payload);
          this.statusMessage = `Đã cập nhật độc giả "${this.form.HoLot} ${this.form.Ten}"!`;
        } else {
          const created = await DocGiaService.create(payload);
          this.statusMessage = `Đã thêm độc giả mới "${created.HoLot || this.form.HoLot} ${created.Ten || this.form.Ten}"!`;
        }
        await this.retrieveData();
        this.initAddForm();
      } catch (error) {
        alert(error.response?.data?.message || "Lỗi khi lưu độc giả!");
      }
    },
    async deleteDocGia() {
      if (!this.editingId) return;
      if (
        confirm(
          `Bạn muốn xóa độc giả "${this.form.HoLot} ${this.form.Ten}"?`
        )
      ) {
        try {
          await DocGiaService.delete(this.editingId);
          this.statusMessage = "Đã xóa độc giả!";
          await this.retrieveData();
          this.initAddForm();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa độc giả!");
        }
      }
    },
    async removeAll() {
      if (confirm("Bạn muốn xóa tất cả độc giả?")) {
        try {
          await DocGiaService.deleteAll();
          this.refreshList();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa tất cả độc giả!");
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
