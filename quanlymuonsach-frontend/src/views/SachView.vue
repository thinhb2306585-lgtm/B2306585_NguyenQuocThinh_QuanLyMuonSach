<template>
  <div class="row">
    <!-- Cột trái: Danh sách sách -->
    <div class="col-md-7">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">
            <i class="fas fa-book text-primary mr-2"></i>Quản lý Danh mục Sách (SACH)
          </h4>
          <span class="badge badge-primary p-2">Tổng: {{ filteredList.length }} đầu sách</span>
        </div>

        <InputSearch
          v-model="searchText"
          placeholder="Tìm theo Mã sách, Tên sách, Tác giả, Mã NXB..."
        />
        <small class="text-muted mt-1 d-block">
          <i class="fas fa-hand-pointer mr-1"></i>Nhấp vào một dòng bên dưới để xem chi tiết / chỉnh sửa hoặc xóa sách.
        </small>

        <div class="table-responsive mt-2">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th style="width: 56px">Bìa</th>
                <th>Mã Sách</th>
                <th>Tên Sách</th>
                <th>Đơn Giá</th>
                <th>Số Quyển</th>
                <th>Năm XB</th>
                <th>Mã NXB</th>
                <th>Nguồn gốc/Tác giả</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item._id"
                :class="{ 'table-primary font-weight-bold': item._id === editingId }"
                style="cursor: pointer"
                @click="selectItem(item)"
              >
                <td class="text-center p-1">
                  <img
                    v-if="item.HinhAnh"
                    :src="item.HinhAnh"
                    :alt="item.TenSach"
                    class="table-book-thumb"
                  />
                  <div v-else class="table-book-thumb-empty">
                    <i class="fas fa-book"></i>
                  </div>
                </td>
                <td><strong>{{ item.MaSach }}</strong></td>
                <td>{{ item.TenSach }}</td>
                <td>{{ Number(item.DonGia || 0).toLocaleString("vi-VN") }} đ</td>
                <td class="text-center">
                  <span
                    class="badge"
                    :class="item.SoQuyen > 0 ? 'badge-success' : 'badge-danger'"
                  >
                    {{ item.SoQuyen }}
                  </span>
                </td>
                <td>{{ item.NamXuatBan }}</td>
                <td>{{ item.MaNXB }}</td>
                <td>{{ item.TacGia }}</td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="8" class="text-center text-muted py-3">
                  Không có dữ liệu sách nào.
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
            <i class="fas fa-plus"></i> Thêm sách mới
          </button>
          <button type="button" class="btn btn-sm btn-danger" @click="removeAll">
            <i class="fas fa-trash"></i> Xóa tất cả
          </button>
        </div>
      </div>
    </div>

    <!-- Cột phải: Form Thêm / Hiệu chỉnh Sách -->
    <div class="col-md-5">
      <div
        ref="formCard"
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
              :class="isEditing ? 'fa-edit text-warning' : 'fa-plus-circle text-success'"
            ></i>
            {{ isEditing ? `Hiệu chỉnh Sách` : "Thêm Sách Mới" }}
          </h4>
          <span
            class="badge"
            :class="isEditing ? 'badge-warning' : 'badge-success'"
          >
            {{ isEditing ? `Đang chọn: ${form.MaSach}` : "Chế độ: Tạo mới" }}
          </span>
        </div>

        <div v-if="statusMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ statusMessage }}
        </div>

        <form @submit.prevent="saveSach">
          <div class="form-group">
            <label>Mã Sách (MaSach - Để trống sẽ tự sinh)</label>
            <input
              v-model="form.MaSach"
              type="text"
              class="form-control"
              placeholder="Tự động sinh (Ví dụ: S006)"
              :disabled="isEditing"
            />
          </div>

          <div class="form-group">
            <label>Tên Sách (TenSach) (*)</label>
            <input
              ref="mainInput"
              v-model="form.TenSach"
              type="text"
              class="form-control"
              required
              placeholder="Nhập tên sách..."
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>Đơn Giá (DonGia) (*)</label>
              <input
                v-model.number="form.DonGia"
                type="number"
                min="0"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-6">
              <label>Số Quyển (SoQuyen) (*)</label>
              <input
                v-model.number="form.SoQuyen"
                type="number"
                min="0"
                class="form-control"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group col-md-5">
              <label>Năm Xuất Bản</label>
              <input
                v-model.number="form.NamXuatBan"
                type="number"
                min="1900"
                max="2100"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-7">
              <label>Nhà Xuất Bản (MaNXB) (*)</label>
              <select v-model="form.MaNXB" class="form-control" required>
                <option value="" disabled>-- Chọn Nhà xuất bản --</option>
                <option
                  v-for="nxb in nxbList"
                  :key="nxb.MaNXB"
                  :value="nxb.MaNXB"
                >
                  {{ nxb.MaNXB }} - {{ nxb.TenNXB }}
                </option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Nguồn gốc / Tác giả (NguonGoc/TacGia) (*)</label>
            <input
              v-model="form.TacGia"
              type="text"
              class="form-control"
              required
              placeholder="Nhập tên tác giả hoặc nguồn gốc"
            />
          </div>

          <!-- Khu vực tải ảnh bìa sách từ máy tính -->
          <div class="form-group">
            <label>Ảnh Bìa Sách (Tải tệp từ máy tính)</label>
            <div class="cover-upload-box d-flex align-items-center">
              <div class="cover-preview-frame mr-3">
                <img
                  v-if="form.HinhAnh"
                  :src="form.HinhAnh"
                  alt="Xem trước bìa sách"
                  class="cover-preview-img"
                />
                <div v-else class="cover-preview-empty">
                  <i class="fas fa-image"></i>
                  <span>Chưa có ảnh</span>
                </div>
              </div>
              <div class="flex-grow-1">
                <input
                  ref="coverFileInput"
                  type="file"
                  accept="image/*"
                  class="d-none"
                  @change="handleCoverUpload"
                />
                <button
                  type="button"
                  class="btn btn-sm btn-outline-primary mb-2"
                  @click="$refs.coverFileInput.click()"
                >
                  <i class="fas fa-upload mr-1"></i>
                  {{ form.HinhAnh ? "Đổi ảnh bìa khác" : "Chọn ảnh bìa từ máy" }}
                </button>
                <button
                  v-if="form.HinhAnh"
                  type="button"
                  class="btn btn-sm btn-outline-danger mb-2 ml-2"
                  @click="clearCover"
                >
                  <i class="fas fa-times mr-1"></i> Gỡ ảnh
                </button>
                <div class="small text-muted">
                  Hỗ trợ JPG, PNG, WEBP. Ảnh sẽ được tự động tối ưu kích thước để hiển thị sắc nét.
                </div>
              </div>
            </div>
          </div>

          <div class="mt-3 d-flex flex-wrap">
            <button type="submit" class="btn btn-primary mr-2 mb-2">
              <i class="fas fa-save"></i> {{ isEditing ? "Lưu cập nhật" : "Lưu sách mới" }}
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-danger mr-2 mb-2"
              @click="deleteSach"
            >
              <i class="fas fa-trash-alt"></i> Xóa sách
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-info mr-2 mb-2"
              @click="borrowThisBook"
            >
              <i class="fas fa-book-medical"></i> Lập phiếu mượn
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
import SachService from "@/services/sach.service";
import NhaXuatBanService from "@/services/nhaxuatban.service";

export default {
  components: { InputSearch },
  data() {
    return {
      sachList: [],
      nxbList: [],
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
      if (!this.searchText) return this.sachList;
      const q = this.searchText.toLowerCase();
      return this.sachList.filter((item) =>
        [
          item.MaSach,
          item.TenSach,
          item.TacGia,
          item.MaNXB,
          item.NamXuatBan,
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
        MaSach: "",
        TenSach: "",
        DonGia: 85000,
        SoQuyen: 10,
        NamXuatBan: 2024,
        MaNXB: "",
        TacGia: "",
        HinhAnh: "",
      };
    },
    handleCoverUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        alert("Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP)!");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Ảnh quá lớn (vui lòng chọn ảnh dưới 10MB)!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Tự động thu gọn ảnh tối đa 480px ngang để lưu MongoDB nhẹ và tải cực nhanh
          const maxW = 480;
          const maxH = 680;
          let { width, height } = img;
          const scale = Math.min(maxW / width, maxH / height, 1);
          width = Math.round(width * scale);
          height = Math.round(height * scale);

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          this.form.HinhAnh = canvas.toDataURL("image/jpeg", 0.84);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    },
    clearCover() {
      this.form.HinhAnh = "";
      if (this.$refs.coverFileInput) {
        this.$refs.coverFileInput.value = "";
      }
    },
    async retrieveData(applyRouteQuery = false) {
      try {
        const [sach, nxb] = await Promise.all([
          SachService.getAll(),
          NhaXuatBanService.getAll(),
        ]);
        this.sachList = sach;
        this.nxbList = nxb;
        if (!this.form.MaNXB && nxb.length > 0) {
          this.form.MaNXB = nxb[0].MaNXB;
        }
        if (applyRouteQuery && this.$route.query.highlight) {
          const hl = this.$route.query.highlight;
          const found = this.sachList.find((s) => s.MaSach === hl);
          if (found) {
            this.selectItem(found);
          }
        }
      } catch (error) {
        console.error(error);
        this.$emit("api-error");
      }
    },
    refreshList() {
      this.statusMessage = "";
      this.searchText = "";
      if (Object.keys(this.$route.query).length > 0) {
        this.$router.replace({ query: {} });
      }
      this.retrieveData(false);
      this.initAddForm();
    },
    initAddForm() {
      this.isEditing = false;
      this.editingId = null;
      this.form = this.getEmptyForm();
      if (this.$refs.coverFileInput) {
        this.$refs.coverFileInput.value = "";
      }
      if (this.nxbList.length > 0) {
        this.form.MaNXB = this.nxbList[0].MaNXB;
      }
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
      if (this.$refs.coverFileInput) {
        this.$refs.coverFileInput.value = "";
      }
      this.form = {
        MaSach: item.MaSach,
        TenSach: item.TenSach,
        DonGia: item.DonGia,
        SoQuyen: item.SoQuyen,
        NamXuatBan: item.NamXuatBan,
        MaNXB: item.MaNXB,
        TacGia: item.TacGia,
        HinhAnh: item.HinhAnh || "",
      };
      this.triggerPulse();
    },
    borrowThisBook() {
      this.$router.push({
        name: "muonsach.list",
        query: { sach: this.form.MaSach },
      });
    },
    async saveSach() {
      try {
        if (this.isEditing && this.editingId) {
          await SachService.update(this.editingId, this.form);
          this.statusMessage = `Đã cập nhật sách "${this.form.TenSach}" thành công!`;
        } else {
          const created = await SachService.create(this.form);
          this.statusMessage = `Đã thêm sách mới "${created.TenSach || this.form.TenSach}" thành công!`;
        }
        await this.retrieveData();
        this.initAddForm();
      } catch (error) {
        alert(error.response?.data?.message || "Đã xảy ra lỗi khi lưu sách!");
      }
    },
    async deleteSach() {
      if (!this.editingId) return;
      if (confirm(`Bạn có chắc muốn xóa sách "${this.form.TenSach}"?`)) {
        try {
          await SachService.delete(this.editingId);
          this.statusMessage = "Đã xóa sách thành công!";
          await this.retrieveData();
          this.initAddForm();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa sách!");
        }
      }
    },
    async removeAll() {
      if (confirm("Bạn có chắc muốn XÓA TẤT CẢ sách trong kho?")) {
        try {
          await SachService.deleteAll();
          this.refreshList();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa tất cả sách!");
        }
      }
    },
  },
  mounted() {
    this.retrieveData(true);
  },
};
</script>

<style scoped>
@import "@/assets/form.css";

.table-book-thumb {
  width: 38px;
  height: 52px;
  object-fit: cover;
  border-radius: 5px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(15, 23, 42, 0.1);
}

.table-book-thumb-empty {
  width: 38px;
  height: 52px;
  margin: 0 auto;
  border-radius: 5px;
  background: #f1f5f9;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
}

.cover-upload-box {
  background: #f8fafc;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  padding: 12px;
}

.cover-preview-frame {
  width: 78px;
  height: 108px;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
}

.cover-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-preview-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 0.7rem;
  text-align: center;
  padding: 4px;
}

.cover-preview-empty i {
  font-size: 1.4rem;
  margin-bottom: 4px;
}
</style>
