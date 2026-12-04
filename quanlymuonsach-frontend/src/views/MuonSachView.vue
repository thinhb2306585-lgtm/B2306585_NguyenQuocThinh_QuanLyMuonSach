<template>
  <div class="row">
    <div class="col-md-8">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">
            <i class="fas fa-clipboard-list text-primary mr-2"></i>Theo Dõi Mượn Sách (THEODOIMUONSACH)
          </h4>
          <div>
            <select v-model="statusFilter" class="form-control form-control-sm">
              <option value="">Tất cả trạng thái ({{ list.length }})</option>
              <option value="Chờ duyệt">Chờ duyệt</option>
              <option value="Đang mượn">Đang mượn</option>
              <option value="Quá hạn">Quá hạn trả</option>
              <option value="Đã trả">Đã trả</option>
            </select>
          </div>
        </div>

        <InputSearch
          v-model="searchText"
          placeholder="Tìm theo Mã ĐG, Tên độc giả, Mã sách, Tên sách, Ngày mượn..."
        />
        <small class="text-muted mt-1 d-block">
          <i class="fas fa-hand-pointer mr-1"></i>Nhấp vào 1 phiếu để sửa hoặc bấm nút <strong>Duyệt / Trả sách</strong> ở cột bên phải.
        </small>

        <div class="table-responsive mt-2">
          <table class="table table-hover table-bordered mb-0">
            <thead class="thead-dark">
              <tr>
                <th>Độc Giả (MADOCGIA)</th>
                <th>Sách (MASACH)</th>
                <th>Ngày Mượn</th>
                <th>Ngày Trả</th>
                <th>Trạng Thái</th>
                <th>NV Duyệt</th>
                <th>Thao tác nhanh</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredList"
                :key="item._id"
                :class="{
                  'table-warning font-weight-bold': item._id === editingId,
                  'table-danger': item._id !== editingId && isOverdue(item),
                }"
                style="cursor: pointer"
                @click="selectItem(item)"
              >
                <td>
                  <strong>{{ item.MaDocGia }}</strong>
                  <div class="small text-muted">{{ getTenDocGia(item.MaDocGia) }}</div>
                </td>
                <td>
                  <strong>{{ item.MaSach }}</strong>
                  <div class="small text-muted">{{ getTenSach(item.MaSach) }}</div>
                </td>
                <td>{{ item.NgayMuon }}</td>
                <td>{{ item.NgayTra || "---" }}</td>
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
                    {{ isOverdue(item) ? "Quá hạn trả" : item.TrangThai || "Đang mượn" }}
                  </span>
                </td>
                <td>{{ item.MSNV || "---" }}</td>
                <td @click.stop class="text-nowrap">
                  <template v-if="item.TrangThai === 'Chờ duyệt'">
                    <button
                      type="button"
                      class="btn btn-sm btn-primary mr-1"
                      title="Duyệt cho mượn (Trừ 1 quyển)"
                      @click="quickUpdateStatus(item, 'Đang mượn')"
                    >
                      <i class="fas fa-check"></i> Duyệt
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger"
                      title="Từ chối & xóa yêu cầu mượn"
                      @click="rejectRequest(item)"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                  </template>
                  <button
                    v-if="item.TrangThai === 'Đang mượn'"
                    type="button"
                    class="btn btn-sm btn-success"
                    title="Xác nhận trả sách (Cộng lại 1 quyển)"
                    @click="quickUpdateStatus(item, 'Đã trả')"
                  >
                    <i class="fas fa-undo"></i> Trả sách
                  </button>
                  <span
                    v-if="item.TrangThai === 'Đã trả'"
                    class="text-success small font-weight-bold"
                  >
                    <i class="fas fa-check-double"></i> Hoàn tất
                  </span>
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="7" class="text-center text-muted py-3">
                  Chưa có bản ghi theo dõi mượn sách nào.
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
            <i class="fas fa-plus"></i> Lập phiếu mượn mới
          </button>
          <button type="button" class="btn btn-sm btn-danger" @click="removeAll">
            <i class="fas fa-trash"></i> Xóa tất cả
          </button>
        </div>
      </div>
    </div>

    <div class="col-md-4">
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
            {{ isEditing ? "Cập nhật Phiếu Mượn" : "Lập Phiếu Mượn" }}
          </h4>
          <span
            class="badge"
            :class="isEditing ? 'badge-warning' : 'badge-success'"
          >
            {{ isEditing ? "Chế độ: Sửa" : "Chế độ: Tạo mới" }}
          </span>
        </div>

        <div v-if="statusMessage" class="alert alert-success py-2 small">
          <i class="fas fa-check-circle mr-1"></i>{{ statusMessage }}
        </div>

        <form @submit.prevent="saveMuonSach">
          <div class="form-group">
            <label>Độc Giả (MaDocGia) (*)</label>
            <select
              ref="mainInput"
              v-model="form.MaDocGia"
              class="form-control"
              required
            >
              <option value="" disabled>-- Chọn độc giả --</option>
              <option
                v-for="dg in docGiaList"
                :key="dg.MaDocGia"
                :value="dg.MaDocGia"
              >
                {{ dg.MaDocGia }} - {{ dg.HoLot }} {{ dg.Ten }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Sách Mượn (MaSach) (*)</label>
            <select v-model="form.MaSach" class="form-control" required>
              <option value="" disabled>-- Chọn sách --</option>
              <option
                v-for="s in sachList"
                :key="s.MaSach"
                :value="s.MaSach"
              >
                {{ s.MaSach }} - {{ s.TenSach }} (Còn {{ s.SoQuyen }} quyển)
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Ngày Mượn (NgayMuon) (*)</label>
            <input
              v-model="form.NgayMuon"
              type="date"
              class="form-control"
              required
            />
          </div>

          <div class="form-group">
            <label>Ngày Trả / Hẹn Trả (NgayTra)</label>
            <input
              v-model="form.NgayTra"
              :min="form.NgayMuon"
              type="date"
              class="form-control"
            />
          </div>

          <div class="form-group">
            <label>Trạng Thái Phiếu Mượn</label>
            <select v-model="form.TrangThai" class="form-control">
              <option value="Chờ duyệt">Chờ duyệt</option>
              <option value="Đang mượn">Đang mượn</option>
              <option value="Đã trả">Đã trả</option>
            </select>
          </div>

          <div class="form-group">
            <label>Nhân Viên Phụ Trách (MSNV)</label>
            <select v-model="form.MSNV" class="form-control">
              <option value="">-- Chưa chọn --</option>
              <option
                v-for="nv in nhanVienList"
                :key="nv.MSNV"
                :value="nv.MSNV"
              >
                {{ nv.MSNV }} - {{ nv.HoTenNV }}
              </option>
            </select>
          </div>

          <div class="mt-3 d-flex flex-wrap">
            <button type="submit" class="btn btn-primary mr-2 mb-2">
              <i class="fas fa-save"></i> {{ isEditing ? "Lưu cập nhật" : "Lưu phiếu mượn" }}
            </button>
            <button
              v-if="isEditing"
              type="button"
              class="btn btn-danger mr-2 mb-2"
              @click="deleteMuonSach"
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
import MuonSachService from "@/services/muonsach.service";
import DocGiaService from "@/services/docgia.service";
import SachService from "@/services/sach.service";
import NhanVienService from "@/services/nhanvien.service";
import AuthService from "@/services/auth.service";
import { getLocalToday } from "@/utils/date.util";

export default {
  components: { InputSearch },
  data() {
    return {
      list: [],
      docGiaList: [],
      sachList: [],
      nhanVienList: [],
      searchText: "",
      statusFilter: "",
      isEditing: false,
      editingId: null,
      pulseForm: false,
      statusMessage: "",
      form: this.getEmptyForm(),
    };
  },
  computed: {
    filteredList() {
      return this.list.filter((item) => {
        let matchStatus = true;
        if (this.statusFilter === "Quá hạn") {
          matchStatus = this.isOverdue(item);
        } else if (this.statusFilter) {
          matchStatus = item.TrangThai === this.statusFilter;
        }
        if (!this.searchText) return matchStatus;
        const q = this.searchText.toLowerCase();
        const text = [
          item.MaDocGia,
          this.getTenDocGia(item.MaDocGia),
          item.MaSach,
          this.getTenSach(item.MaSach),
          item.NgayMuon,
          item.NgayTra,
          item.MSNV,
        ]
          .join(" ")
          .toLowerCase();
        return matchStatus && text.includes(q);
      });
    },
  },
  methods: {
    isOverdue(item) {
      if (item.TrangThai !== "Đang mượn" || !item.NgayTra) return false;
      return item.NgayTra < getLocalToday();
    },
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
      const today = getLocalToday();
      const auth = AuthService.getAuth();
      return {
        MaDocGia: "",
        MaSach: "",
        NgayMuon: today,
        NgayTra: "",
        TrangThai: "Đang mượn",
        MSNV: auth && auth.role === "nhanvien" ? auth.user.MSNV : "NV001",
      };
    },
    getTenDocGia(maDG) {
      const found = this.docGiaList.find((d) => d.MaDocGia === maDG);
      return found ? `${found.HoLot} ${found.Ten}` : "";
    },
    getTenSach(maSach) {
      const found = this.sachList.find((s) => s.MaSach === maSach);
      return found ? found.TenSach : "";
    },
    async retrieveData(applyRouteQuery = false) {
      try {
        const [muon, dg, sach, nv] = await Promise.all([
          MuonSachService.getAll(),
          DocGiaService.getAll(),
          SachService.getAll(),
          NhanVienService.getAll(),
        ]);
        this.list = muon;
        this.docGiaList = dg;
        this.sachList = sach;
        this.nhanVienList = nv;

        if (!this.form.MaDocGia && dg.length > 0) {
          this.form.MaDocGia = dg[0].MaDocGia;
        }
        if (!this.form.MaSach && sach.length > 0) {
          this.form.MaSach = sach[0].MaSach;
        }
        if (applyRouteQuery) {
          if (this.$route.query.docgia) {
            this.searchText = this.$route.query.docgia;
            this.form.MaDocGia = this.$route.query.docgia;
          }
          if (this.$route.query.sach) {
            this.form.MaSach = this.$route.query.sach;
            this.triggerPulse();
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
      this.statusFilter = "";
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
      if (this.docGiaList.length > 0) {
        this.form.MaDocGia = this.docGiaList[0].MaDocGia;
      }
      if (this.sachList.length > 0) {
        this.form.MaSach = this.sachList[0].MaSach;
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
      this.form = {
        MaDocGia: item.MaDocGia,
        MaSach: item.MaSach,
        NgayMuon: item.NgayMuon,
        NgayTra: item.NgayTra || "",
        TrangThai: item.TrangThai || "Đang mượn",
        MSNV: item.MSNV || "",
      };
      this.triggerPulse();
    },
    async quickUpdateStatus(item, newStatus) {
      try {
        const auth = AuthService.getAuth();
        const msnv =
          auth && auth.role === "nhanvien"
            ? auth.user.MSNV
            : item.MSNV || "NV001";
        const today = getLocalToday();
        const safeReturnDate = today >= item.NgayMuon ? today : item.NgayMuon;
        const res = await MuonSachService.update(item._id, {
          ...item,
          TrangThai: newStatus,
          MSNV: msnv,
          NgayTra: newStatus === "Đã trả" ? safeReturnDate : item.NgayTra,
        });
        this.statusMessage =
          newStatus === "Đang mượn"
            ? `Đã duyệt phiếu mượn sách ${item.MaSach} cho độc giả ${item.MaDocGia}!`
            : `Đã xác nhận trả sách ${item.MaSach} (cộng lại 1 quyển vào kho)!`;
        // Đồng bộ lại Form bên phải nếu Nhân viên đang chọn đúng phiếu vừa thao tác nhanh
        if (this.editingId === item._id) {
          const updated = res.document;
          if (updated) {
            this.form = {
              MaDocGia: updated.MaDocGia,
              MaSach: updated.MaSach,
              NgayMuon: updated.NgayMuon,
              NgayTra: updated.NgayTra || "",
              TrangThai: updated.TrangThai,
              MSNV: updated.MSNV || "",
            };
          } else {
            this.initAddForm();
          }
        }
        await this.retrieveData(false);
      } catch (error) {
        alert(error.response?.data?.message || "Lỗi khi cập nhật trạng thái!");
      }
    },
    async rejectRequest(item) {
      if (
        confirm(
          `Từ chối và xóa yêu cầu mượn sách "${this.getTenSach(item.MaSach)}" của độc giả ${item.MaDocGia}?`
        )
      ) {
        try {
          await MuonSachService.delete(item._id);
          this.statusMessage = `Đã từ chối yêu cầu mượn sách ${item.MaSach} của ${item.MaDocGia}.`;
          if (this.editingId === item._id) {
            this.initAddForm();
          }
          await this.retrieveData(false);
        } catch (error) {
          alert(error.response?.data?.message || "Lỗi khi từ chối yêu cầu!");
        }
      }
    },
    async saveMuonSach() {
      if (this.form.NgayTra && this.form.NgayTra < this.form.NgayMuon) {
        alert("Ngày trả phải lớn hơn hoặc bằng ngày mượn!");
        return;
      }
      try {
        if (this.isEditing && this.editingId) {
          await MuonSachService.update(this.editingId, this.form);
          this.statusMessage = "Đã cập nhật phiếu mượn sách thành công!";
        } else {
          await MuonSachService.create(this.form);
          this.statusMessage = "Đã lập phiếu mượn sách mới thành công!";
        }
        await this.retrieveData();
        this.initAddForm();
      } catch (error) {
        alert(error.response?.data?.message || "Lỗi khi lưu phiếu mượn!");
      }
    },
    async deleteMuonSach() {
      if (!this.editingId) return;
      if (confirm("Bạn có chắc muốn xóa phiếu mượn sách này?")) {
        try {
          await MuonSachService.delete(this.editingId);
          this.statusMessage = "Đã xóa phiếu mượn sách!";
          await this.retrieveData();
          this.initAddForm();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa phiếu mượn!");
        }
      }
    },
    async removeAll() {
      if (confirm("Bạn muốn xóa tất cả phiếu theo dõi mượn sách? (Sách đang mượn sẽ tự hoàn lại kho)")) {
        try {
          await MuonSachService.deleteAll();
          this.refreshList();
        } catch (error) {
          alert(error.response?.data?.message || "Không thể xóa tất cả phiếu mượn!");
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
</style>
