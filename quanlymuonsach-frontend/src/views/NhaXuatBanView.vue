<template>
  <div class="row">
    <div class="col-md-7">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">
            <i class="fas fa-building text-success mr-2"></i>Quản lý Nhà Xuất Bản (NHAXUATBAN)
          </h4>
          <span class="badge badge-success p-2">Tổng: {{ filteredList.length }} NXB</span>
        </div>

        <InputSearch
          v-model="searchText"
          placeholder="Tìm theo Mã NXB, Tên NXB, Địa chỉ..."
        />
        <small class="text-muted mt-1 d-block">
          <i class="fas fa-hand-pointer mr-1"></i>Nhấp vào một dòng trong bảng để hiệu chỉnh hoặc xem sách của NXB đó.
        </small>

        <div class="table-responsive mt-2">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th>Mã NXB (MANXB)</th>
                <th>Tên Nhà Xuất Bản (TENNXB)</th>
                <th>Địa Chỉ (DIACHI)</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item._id"
                :class="{ 'table-success font-weight-bold': item._id === editingId }"
                style="cursor: pointer"
                @click="selectItem(item)"
              >
                <td><strong>{{ item.MaNXB }}</strong></td>
                <td>{{ item.TenNXB }}</td>
                <td>{{ item.DiaChi }}</td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="3" class="text-center text-muted py-3">
                  Không có nhà xuất bản nào.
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
            <i class="fas fa-plus"></i> Thêm NXB mới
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
              :class="isEditing ? 'fa-edit text-warning' : 'fa-plus-circle text-success'"
            ></i>
            {{ isEditing ? `Hiệu chỉnh NXB` : "Thêm Nhà Xuất Bản" }}
          </h4>
          <span
            class="badge"
            :class="isEditing ? 'badge-warning' : 'badge-success'"
          >
            {{ isEditing ? `Đang chọn: ${form.MaNXB}` : "Chế độ: Tạo mới" }}
          </span>
        </div>

        <div v-if="statusMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ statusMessage }}
        </div>

        <form @submit.prevent="saveNXB">
          <div class="form-group">
            <label>Mã Nhà Xuất Bản (MaNXB - Để trống tự sinh)</label>
            <input
              v-model="form.MaNXB"
              type="text"
              class="form-control"
              placeholder="Tự động sinh (Ví dụ: NXB005)"
              :disabled="isEditing"
            />
          </div>

          <div class="form-group">
            <label>Tên Nhà Xuất Bản (TenNXB) (*)</label>
            <input
              ref="mainInput"
              v-model="form.TenNXB"
              type="text"
              class="form-control"
              required
              placeholder="Nhập tên nhà xuất bản"
            />
          </div>

          <div class="form-group">
            <label>Địa Chỉ (DiaChi) (*)</label>
            <input
              v-model="form.DiaChi"
              type="text"
              class="form-control"
              required
              placeholder="Nhập địa chỉ nhà xuất bản"
            />
          </div>

          <div class="mt-3 d-flex flex-wrap">
            <button type="submit" class="btn btn-primary mr-2 mb-2">
              <i class="fas fa-save"></i> {{ isEditing ? "Lưu cập nhật" : "Lưu NXB mới" }}
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-danger mr-2 mb-2"
              @click="deleteNXB"
            >
              <i class="fas fa-trash-alt"></i> Xóa
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-info mr-2 mb-2"
              @click="viewBooksOfNXB"
            >
              <i class="fas fa-book"></i> Xem sách của NXB này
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
import NhaXuatBanService from "@/services/nhaxuatban.service";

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
      form: {
        MaNXB: "",
        TenNXB: "",
        DiaChi: "",
      },
    };
  },
  computed: {
    filteredList() {
      if (!this.searchText) return this.list;
      const q = this.searchText.toLowerCase();
      return this.list.filter((item) =>
        [item.MaNXB, item.TenNXB, item.DiaChi]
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
    async retrieveData() {
      try {
        this.list = await NhaXuatBanService.getAll();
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
      this.form = { MaNXB: "", TenNXB: "", DiaChi: "" };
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
        MaNXB: item.MaNXB,
        TenNXB: item.TenNXB,
        DiaChi: item.DiaChi,
      };
      this.triggerPulse();
    },
    viewBooksOfNXB() {
      this.$router.push({
        name: "trangchu",
        query: { nxb: this.form.MaNXB },
      });
    },
    async saveNXB() {
      try {
        if (this.isEditing && this.editingId) {
          await NhaXuatBanService.update(this.editingId, this.form);
          this.statusMessage = `Đã cập nhật Nhà xuất bản "${this.form.TenNXB}"!`;
        } else {
          const created = await NhaXuatBanService.create(this.form);
          this.statusMessage = `Đã thêm Nhà xuất bản "${created.TenNXB || this.form.TenNXB}"!`;
        }
        await this.retrieveData();
        this.initAddForm();
      } catch (error) {
        alert(error.response?.data?.message || "Lỗi khi lưu Nhà xuất bản!");
      }
    },
    async deleteNXB() {
      if (!this.editingId) return;
      if (confirm(`Bạn muốn xóa Nhà xuất bản "${this.form.TenNXB}"?`)) {
        try {
          await NhaXuatBanService.delete(this.editingId);
          this.statusMessage = "Đã xóa Nhà xuất bản!";
          await this.retrieveData();
          this.initAddForm();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa Nhà xuất bản!");
        }
      }
    },
    async removeAll() {
      if (confirm("Bạn muốn xóa tất cả Nhà xuất bản?")) {
        try {
          await NhaXuatBanService.deleteAll();
          this.refreshList();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa tất cả Nhà xuất bản!");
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
