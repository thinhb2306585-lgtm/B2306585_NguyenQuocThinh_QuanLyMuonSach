<template>
  <div>
    <!-- Thông báo nếu cố truy cập trang quản trị khi không phải Nhân viên -->
    <div v-if="$route.query.denied === '1'" class="alert alert-warning py-2 mb-3">
      <i class="fas fa-lock mr-2"></i>
      Chức năng quản trị chỉ dành cho tài khoản <strong>Nhân viên thư viện</strong>.
    </div>

    <!-- Khu vực KPI dành cho Nhân viên -->
    <div v-if="isStaff" class="row mb-4">
      <div class="col-md-3 col-sm-6 mb-3">
        <div
          class="card stat-card p-3 mb-0 clickable-card"
          title="Bấm để chuyển đến trang Quản lý Sách"
          @click="$router.push({ name: 'sach.list' })"
        >
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="stat-label">Tổng đầu sách</div>
              <div class="stat-value text-dark">{{ sachList.length }}</div>
              <div class="stat-link text-primary">Quản lý kho sách &rarr;</div>
            </div>
            <div class="stat-icon-circle bg-soft-blue">
              <i class="fas fa-book"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div
          class="card stat-card p-3 mb-0 clickable-card"
          title="Bấm để chuyển đến trang Quản lý Nhà xuất bản"
          @click="$router.push({ name: 'nxb.list' })"
        >
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="stat-label">Nhà xuất bản</div>
              <div class="stat-value text-dark">{{ nxbList.length }}</div>
              <div class="stat-link text-success">Quản lý NXB &rarr;</div>
            </div>
            <div class="stat-icon-circle bg-soft-emerald">
              <i class="fas fa-building"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div
          class="card stat-card p-3 mb-0 clickable-card"
          title="Bấm để chuyển đến trang Quản lý Độc giả"
          @click="$router.push({ name: 'docgia.list' })"
        >
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="stat-label">Độc giả thành viên</div>
              <div class="stat-value text-dark">{{ docGiaList.length }}</div>
              <div class="stat-link text-info">Danh sách độc giả &rarr;</div>
            </div>
            <div class="stat-icon-circle bg-soft-sky">
              <i class="fas fa-users"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-3 col-sm-6 mb-3">
        <div
          class="card stat-card p-3 mb-0 clickable-card"
          title="Bấm để chuyển đến trang Theo dõi mượn sách"
          @click="$router.push({ name: 'muonsach.list' })"
        >
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="stat-label">Đang mượn / Chờ duyệt</div>
              <div class="stat-value text-dark">{{ activeBorrowCount }}</div>
              <div class="stat-link text-warning-dark">Duyệt phiếu mượn &rarr;</div>
            </div>
            <div class="stat-icon-circle bg-soft-amber">
              <i class="fas fa-clipboard-check"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Hero Banner thanh lịch dành cho Khách hoặc Độc giả -->
    <div v-else class="lib-hero-banner mb-4">
      <div class="row align-items-center">
        <div class="col-lg-8">
          <span class="hero-kicker">
            <i class="fas fa-sparkles mr-1"></i> THƯ VIỆN TRỰC TUYẾN
          </span>
          <h2 class="hero-title book-title-serif mt-2 mb-2">
            Khám phá kho tri thức &amp; Đăng ký mượn sách nhanh chóng
          </h2>
          <p class="hero-desc mb-3">
            Hiện có <strong>{{ sachList.length }}</strong> đầu sách chọn lọc từ
            <strong>{{ nxbList.length }}</strong> nhà xuất bản uy tín.
            <span v-if="isDocGia">
              Bạn đang có <strong>{{ activeBorrowCount }} / 3</strong> phiếu mượn đang hoạt động.
            </span>
            <span v-else>
              Đăng nhập bằng tài khoản Độc giả hoặc đăng ký thành viên mới để mượn sách ngay.
            </span>
          </p>
        </div>
        <div class="col-lg-4 text-lg-right mt-2 mt-lg-0">
          <router-link
            v-if="isDocGia"
            :to="{ name: 'docgia.history' }"
            class="btn btn-warning font-weight-bold px-4 py-2 shadow-sm"
          >
            <i class="fas fa-history mr-1"></i> Lịch sử mượn của tôi
          </router-link>
          <router-link
            v-else
            :to="{ name: 'login' }"
            class="btn btn-warning font-weight-bold px-4 py-2 shadow-sm"
          >
            <i class="fas fa-sign-in-alt mr-1"></i> Đăng nhập / Đăng ký
          </router-link>
        </div>
      </div>
    </div>

    <!-- Cảnh báo cho Độc giả khi có sách quá hạn hoặc đạt giới hạn mượn -->
    <div
      v-if="isDocGia && (myOverdueCount > 0 || activeBorrowCount >= 3)"
      class="alert alert-warning d-flex align-items-center justify-content-between flex-wrap mb-4 shadow-sm"
    >
      <div class="small">
        <i class="fas fa-exclamation-triangle mr-2"></i>
        <span v-if="myOverdueCount > 0">
          Bạn hiện có <strong>{{ myOverdueCount }} phiếu mượn quá hạn trả</strong>. Vui lòng trả sách quá hạn trước khi đăng ký mượn thêm.
        </span>
        <span v-else>
          Bạn đã đạt giới hạn tối đa <strong>3 quyển</strong> đang mượn / chờ duyệt cùng lúc. Vui lòng trả bớt sách trước khi mượn thêm.
        </span>
      </div>
      <router-link
        :to="{ name: 'docgia.history' }"
        class="btn btn-sm btn-outline-dark font-weight-bold mt-2 mt-md-0"
      >
        Xem lịch sử mượn
      </router-link>
    </div>

    <!-- Thanh tìm kiếm & lọc NXB -->
    <div class="card p-3 mb-4">
      <div class="row align-items-center">
        <div class="col-md-6 mb-2 mb-md-0">
          <InputSearch
            v-model="searchText"
            placeholder="Tìm theo tên sách, mã sách, tác giả hoặc nhà xuất bản..."
          />
        </div>
        <div class="col-md-4 mb-2 mb-md-0">
          <select v-model="selectedNXB" class="form-control">
            <option value="">-- Tất cả Nhà xuất bản --</option>
            <option v-for="nxb in nxbList" :key="nxb.MaNXB" :value="nxb.MaNXB">
              {{ nxb.TenNXB }} ({{ nxb.MaNXB }})
            </option>
          </select>
        </div>
        <div class="col-md-2">
          <button
            class="btn btn-outline-secondary btn-block"
            @click="resetAndLoad"
          >
            <i class="fas fa-sync-alt mr-1"></i> Làm mới
          </button>
        </div>
      </div>
    </div>

    <!-- Tiêu đề danh mục -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h5 class="font-weight-bold text-dark mb-0">
        <i class="fas fa-swatchbook text-warning mr-2"></i>Danh mục sách hiện có
      </h5>
      <span class="text-muted small">
        Hiển thị <strong>{{ filteredBooks.length }}</strong> / {{ sachList.length }} đầu sách
      </span>
    </div>

    <!-- Danh sách sách dạng lưới Card bìa màu thư viện -->
    <div v-if="filteredBooks.length > 0" class="row">
      <div
        v-for="(book, idx) in filteredBooks"
        :key="book._id"
        class="col-lg-4 col-md-6 mb-4"
      >
        <div class="card book-card h-100 d-flex flex-column justify-content-between overflow-hidden">
          <div>
            <!-- Khu vực ảnh bìa sách (hoặc dải màu mặc định nếu chưa tải ảnh bìa) -->
            <div
              v-if="book.HinhAnh"
              class="book-cover-showcase"
            >
              <div
                class="book-cover-blur-bg"
                :style="{ backgroundImage: `url(${book.HinhAnh})` }"
              ></div>
              <div class="book-cover-top-badges d-flex justify-content-between align-items-center">
                <span class="book-code-chip">{{ book.MaSach }}</span>
                <span
                  class="book-stock-chip"
                  :class="book.SoQuyen > 0 ? 'stock-available' : 'stock-empty'"
                >
                  <i
                    class="fas mr-1"
                    :class="book.SoQuyen > 0 ? 'fa-check-circle' : 'fa-times-circle'"
                  ></i>
                  {{ book.SoQuyen > 0 ? `Còn ${book.SoQuyen} quyển` : "Hết sách" }}
                </span>
              </div>
              <img
                :src="book.HinhAnh"
                :alt="book.TenSach"
                class="book-cover-real-img"
              />
            </div>

            <div
              v-else
              class="book-cover-strip"
              :style="{ background: getBookGradient(book.MaSach, idx) }"
            >
              <div class="d-flex justify-content-between align-items-center">
                <span class="book-code-chip">{{ book.MaSach }}</span>
                <span
                  class="book-stock-chip"
                  :class="book.SoQuyen > 0 ? 'stock-available' : 'stock-empty'"
                >
                  <i
                    class="fas mr-1"
                    :class="book.SoQuyen > 0 ? 'fa-check-circle' : 'fa-times-circle'"
                  ></i>
                  {{ book.SoQuyen > 0 ? `Còn ${book.SoQuyen} quyển` : "Hết sách" }}
                </span>
              </div>
              <div class="book-cover-watermark">
                <i class="fas fa-book-open"></i>
              </div>
            </div>

            <!-- Nội dung thông tin sách -->
            <div class="p-3">
              <h5 class="book-title-serif font-weight-bold text-dark mb-2 book-title-clamp">
                {{ book.TenSach }}
              </h5>
              <div class="book-meta-list">
                <div class="book-meta-item">
                  <i class="fas fa-feather-alt"></i>
                  <span>{{ book.TacGia || "Chưa rõ tác giả" }}</span>
                </div>
                <div class="book-meta-item">
                  <i class="fas fa-building"></i>
                  <span>{{ getTenNXB(book.MaNXB) }}</span>
                </div>
                <div class="book-meta-item">
                  <i class="fas fa-calendar-alt"></i>
                  <span>Năm xuất bản: {{ book.NamXuatBan }}</span>
                </div>
              </div>
              <div class="book-price mt-3">
                {{ formatCurrency(book.DonGia) }}
              </div>
            </div>
          </div>

          <!-- Footer hành động -->
          <div class="px-3 pb-3 pt-2 border-top bg-light-subtle d-flex justify-content-between align-items-center">
            <span
              v-if="isDocGia && getMyBookStatus(book.MaSach)"
              class="badge py-2 px-3"
              :class="
                getMyBookStatus(book.MaSach) === 'Đang mượn'
                  ? 'badge-primary'
                  : 'badge-warning'
              "
            >
              <i class="fas fa-check-circle mr-1"></i>
              {{
                getMyBookStatus(book.MaSach) === "Đang mượn"
                  ? "Bạn đang mượn"
                  : "Đã gửi yêu cầu"
              }}
            </span>
            <button
              v-else
              type="button"
              class="btn btn-sm btn-primary"
              :disabled="book.SoQuyen <= 0"
              @click="openQuickBorrow(book)"
            >
              <i class="fas fa-book-medical mr-1"></i> Đăng ký mượn
            </button>

            <button
              v-if="isStaff"
              type="button"
              class="btn btn-sm btn-outline-secondary"
              @click="goToBookDetail(book)"
            >
              <i class="fas fa-pen mr-1"></i> Hiệu chỉnh
            </button>
            <button
              v-else
              type="button"
              class="btn btn-sm btn-outline-secondary"
              @click="detailBook = book"
            >
              <i class="fas fa-eye mr-1"></i> Chi tiết
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card p-5 text-center">
      <div class="text-muted mb-2" style="font-size: 2.5rem">
        <i class="fas fa-search"></i>
      </div>
      <h5 class="font-weight-bold text-dark">Không tìm thấy cuốn sách nào</h5>
      <p class="text-muted small mb-3">
        Thử đổi từ khóa tìm kiếm hoặc chọn lại "Tất cả Nhà xuất bản".
      </p>
      <div>
        <button class="btn btn-sm btn-outline-primary" @click="resetAndLoad">
          Xem tất cả sách
        </button>
      </div>
    </div>

    <!-- Modal Xem Chi Tiết Sách (Dành cho Độc giả / Khách) -->
    <div
      v-if="detailBook"
      class="modal-backdrop-custom"
      @click.self="detailBook = null"
    >
      <div class="modal-card-custom">
        <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
          <div>
            <span class="badge badge-dark mb-1">{{ detailBook.MaSach }}</span>
            <h5 class="book-title-serif font-weight-bold text-dark mb-0">
              {{ detailBook.TenSach }}
            </h5>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-light"
            @click="detailBook = null"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="d-flex mb-3 flex-column flex-sm-row align-items-center align-items-sm-start">
          <img
            v-if="detailBook.HinhAnh"
            :src="detailBook.HinhAnh"
            :alt="detailBook.TenSach"
            class="detail-book-cover mb-3 mb-sm-0 mr-sm-3"
          />
          <div class="detail-grid flex-grow-1 w-100">
            <div class="detail-row">
              <span class="detail-label">Nguồn gốc / Tác giả</span>
              <span class="detail-val">{{ detailBook.TacGia }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Nhà xuất bản</span>
              <span class="detail-val">{{ getTenNXB(detailBook.MaNXB) }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Năm xuất bản</span>
              <span class="detail-val">{{ detailBook.NamXuatBan }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Đơn giá</span>
              <span class="detail-val text-danger font-weight-bold">
                {{ formatCurrency(detailBook.DonGia) }}
              </span>
            </div>
            <div class="detail-row border-0">
              <span class="detail-label">Tình trạng kho</span>
              <span
                class="badge"
                :class="detailBook.SoQuyen > 0 ? 'badge-success' : 'badge-danger'"
              >
                {{ detailBook.SoQuyen > 0 ? `Còn ${detailBook.SoQuyen} quyển` : "Hết sách" }}
              </span>
            </div>
          </div>
        </div>

        <div class="d-flex justify-content-end align-items-center border-top pt-3">
          <button
            type="button"
            class="btn btn-light mr-2"
            @click="detailBook = null"
          >
            Đóng
          </button>
          <span
            v-if="isDocGia && getMyBookStatus(detailBook.MaSach)"
            class="badge py-2 px-3"
            :class="
              getMyBookStatus(detailBook.MaSach) === 'Đang mượn'
                ? 'badge-primary'
                : 'badge-warning'
            "
          >
            <i class="fas fa-check-circle mr-1"></i>
            {{
              getMyBookStatus(detailBook.MaSach) === "Đang mượn"
                ? "Bạn đang mượn sách này"
                : "Bạn đã gửi yêu cầu mượn"
            }}
          </span>
          <button
            v-else
            type="button"
            class="btn btn-primary"
            :disabled="detailBook.SoQuyen <= 0"
            @click="
              const b = detailBook;
              detailBook = null;
              openQuickBorrow(b);
            "
          >
            <i class="fas fa-book-medical mr-1"></i> Đăng ký mượn sách này
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Đăng ký Mượn Sách -->
    <div
      v-if="borrowingBook"
      class="modal-backdrop-custom"
      @click.self="borrowingBook = null"
    >
      <div class="modal-card-custom">
        <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
          <h5 class="text-dark mb-0 font-weight-bold">
            <i class="fas fa-book-medical text-primary mr-2"></i>Đăng Ký Mượn Sách
          </h5>
          <button
            type="button"
            class="btn btn-sm btn-light"
            @click="borrowingBook = null"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="borrow-book-summary mb-3 d-flex align-items-center">
          <img
            v-if="borrowingBook.HinhAnh"
            :src="borrowingBook.HinhAnh"
            :alt="borrowingBook.TenSach"
            class="borrow-book-thumb mr-3"
          />
          <div>
            <div class="font-weight-bold text-dark">
              {{ borrowingBook.TenSach }}
              <span class="badge badge-dark ml-1">{{ borrowingBook.MaSach }}</span>
            </div>
            <div class="small text-muted mt-1">
              Tác giả: {{ borrowingBook.TacGia }} &bull; Kho còn:
              <strong class="text-success">{{ borrowingBook.SoQuyen }} quyển</strong>
            </div>
          </div>
        </div>

        <form @submit.prevent="submitQuickBorrow">
          <div v-if="isStaff" class="form-group">
            <label>Chọn Độc giả mượn sách (*)</label>
            <select v-model="borrowForm.MaDocGia" class="form-control" required>
              <option value="" disabled>-- Chọn độc giả --</option>
              <option
                v-for="dg in docGiaList"
                :key="dg.MaDocGia"
                :value="dg.MaDocGia"
              >
                {{ dg.MaDocGia }} - {{ dg.HoLot }} {{ dg.Ten }} (SĐT: {{ dg.DienThoai }})
              </option>
            </select>
          </div>

          <div v-else class="form-group">
            <label>Độc giả đăng ký mượn</label>
            <input
              type="text"
              class="form-control"
              :value="`${auth.user.MaDocGia} - ${auth.user.HoLot || ''} ${auth.user.Ten}`"
              disabled
            />
          </div>

          <div class="form-row">
            <div class="form-group col-md-6">
              <label>Ngày mượn (*)</label>
              <input
                type="date"
                v-model="borrowForm.NgayMuon"
                class="form-control"
                required
              />
            </div>
            <div class="form-group col-md-6">
              <label>Ngày hẹn trả (*)</label>
              <input
                type="date"
                v-model="borrowForm.NgayTra"
                :min="borrowForm.NgayMuon"
                class="form-control"
                required
              />
            </div>
          </div>

          <p v-if="borrowError" class="text-danger small font-weight-bold mb-2">
            <i class="fas fa-exclamation-triangle mr-1"></i>{{ borrowError }}
          </p>

          <div class="d-flex justify-content-end mt-3 pt-3 border-top">
            <button
              type="button"
              class="btn btn-light mr-2"
              @click="borrowingBook = null"
            >
              Hủy bỏ
            </button>
            <button type="submit" class="btn btn-success font-weight-bold">
              <i class="fas fa-check mr-1"></i> Xác nhận mượn sách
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
import DocGiaService from "@/services/docgia.service";
import MuonSachService from "@/services/muonsach.service";
import AuthService from "@/services/auth.service";
import { getLocalToday, getLocalDateOffset } from "@/utils/date.util";

const BOOK_GRADIENTS = [
  "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
  "linear-gradient(135deg, #065f46 0%, #10b981 100%)",
  "linear-gradient(135deg, #7c2d12 0%, #d97706 100%)",
  "linear-gradient(135deg, #312e81 0%, #6366f1 100%)",
  "linear-gradient(135deg, #831843 0%, #ec4899 100%)",
  "linear-gradient(135deg, #134e4a 0%, #14b8a6 100%)",
];

export default {
  components: { InputSearch },
  data() {
    return {
      auth: AuthService.getAuth(),
      sachList: [],
      nxbList: [],
      docGiaList: [],
      muonSachList: [],
      searchText: "",
      selectedNXB: "",
      detailBook: null,
      borrowingBook: null,
      borrowError: "",
      borrowForm: {
        MaDocGia: "",
        NgayMuon: getLocalToday(),
        NgayTra: getLocalDateOffset(7),
      },
    };
  },
  computed: {
    isStaff() {
      return this.auth?.role === "nhanvien";
    },
    isDocGia() {
      return this.auth?.role === "docgia";
    },
    activeBorrowCount() {
      return this.muonSachList.filter(
        (m) => m.TrangThai === "Đang mượn" || m.TrangThai === "Chờ duyệt"
      ).length;
    },
    myOverdueCount() {
      const today = getLocalToday();
      return this.muonSachList.filter(
        (m) => m.TrangThai === "Đang mượn" && m.NgayTra && m.NgayTra < today
      ).length;
    },
    filteredBooks() {
      return this.sachList.filter((b) => {
        const matchNXB = !this.selectedNXB || b.MaNXB === this.selectedNXB;
        if (!this.searchText) return matchNXB;
        const q = this.searchText.toLowerCase();
        const text = [b.MaSach, b.TenSach, b.TacGia, this.getTenNXB(b.MaNXB)]
          .join(" ")
          .toLowerCase();
        return matchNXB && text.includes(q);
      });
    },
  },
  methods: {
    getBookGradient(maSach, idx) {
      let hash = idx;
      if (maSach) {
        hash = [...maSach].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      }
      return BOOK_GRADIENTS[hash % BOOK_GRADIENTS.length];
    },
    syncAuth() {
      this.auth = AuthService.getAuth();
      this.loadAllData();
    },
    resetAndLoad() {
      this.searchText = "";
      this.selectedNXB = "";
      if (Object.keys(this.$route.query).length > 0) {
        this.$router.replace({ query: {} });
      }
      this.loadAllData();
    },
    async loadAllData() {
      try {
        const [sach, nxb] = await Promise.all([
          SachService.getAll(),
          NhaXuatBanService.getAll(),
        ]);
        this.sachList = sach;
        this.nxbList = nxb;

        if (this.isStaff) {
          const [docgia, muonsach] = await Promise.all([
            DocGiaService.getAll(),
            MuonSachService.getAll(),
          ]);
          this.docGiaList = docgia;
          this.muonSachList = muonsach;
        } else if (this.isDocGia) {
          this.docGiaList = [];
          this.muonSachList = await MuonSachService.getAll();
        } else {
          this.docGiaList = [];
          this.muonSachList = [];
        }
      } catch (error) {
        console.error(error);
        this.$emit("api-error");
      }
    },
    getTenNXB(maNXB) {
      const found = this.nxbList.find((n) => n.MaNXB === maNXB);
      return found ? `${found.TenNXB} (${found.MaNXB})` : maNXB || "Chưa gán";
    },
    getMyBookStatus(maSach) {
      if (!this.isDocGia) return null;
      const found = this.muonSachList.find(
        (m) =>
          m.MaSach === maSach &&
          (m.TrangThai === "Đang mượn" || m.TrangThai === "Chờ duyệt")
      );
      return found ? found.TrangThai : null;
    },
    formatCurrency(val) {
      return Number(val || 0).toLocaleString("vi-VN") + " đ";
    },
    goToBookDetail(book) {
      this.$router.push({
        name: "sach.list",
        query: { highlight: book.MaSach },
      });
    },
    openQuickBorrow(book) {
      if (!this.auth) {
        if (
          confirm(
            "Bạn cần đăng nhập tài khoản Độc giả hoặc Nhân viên để đăng ký mượn sách. Chuyển đến trang Đăng nhập ngay?"
          )
        ) {
          this.$router.push({ name: "login" });
        }
        return;
      }
      this.borrowError = "";
      this.borrowingBook = book;
      this.borrowForm.NgayMuon = getLocalToday();
      this.borrowForm.NgayTra = getLocalDateOffset(7);
      if (this.isDocGia) {
        this.borrowForm.MaDocGia = this.auth.user.MaDocGia;
      } else if (!this.borrowForm.MaDocGia && this.docGiaList.length > 0) {
        this.borrowForm.MaDocGia = this.docGiaList[0].MaDocGia;
      }
    },
    async submitQuickBorrow() {
      this.borrowError = "";
      if (!this.borrowingBook || !this.borrowForm.MaDocGia) return;

      if (
        this.borrowForm.NgayTra &&
        this.borrowForm.NgayTra < this.borrowForm.NgayMuon
      ) {
        this.borrowError = "Ngày hẹn trả phải lớn hơn hoặc bằng ngày mượn!";
        return;
      }

      try {
        await MuonSachService.create({
          MaDocGia: this.borrowForm.MaDocGia,
          MaSach: this.borrowingBook.MaSach,
          NgayMuon: this.borrowForm.NgayMuon,
          NgayTra: this.borrowForm.NgayTra,
          TrangThai: this.isStaff ? "Đang mượn" : "Chờ duyệt",
          MSNV: this.isStaff ? this.auth.user.MSNV : "",
        });
        this.borrowingBook = null;
        await this.loadAllData();
        if (this.isStaff) {
          if (
            confirm(
              "Đã lập phiếu mượn thành công! Chuyển sang trang Theo dõi mượn sách?"
            )
          ) {
            this.$router.push({ name: "muonsach.list" });
          }
        } else {
          if (
            confirm(
              "Đã gửi yêu cầu mượn sách (Chờ thủ thư duyệt)! Xem trong Lịch sử mượn của tôi?"
            )
          ) {
            this.$router.push({ name: "docgia.history" });
          }
        }
      } catch (error) {
        this.borrowError =
          error.response?.data?.message || "Lỗi khi đăng ký mượn sách!";
      }
    },
  },
  watch: {
    "$route.query.nxb"(newNxb) {
      this.selectedNXB = newNxb || "";
    },
  },
  mounted() {
    window.addEventListener("auth-changed", this.syncAuth);
    if (this.$route.query.nxb) {
      this.selectedNXB = this.$route.query.nxb;
    }
    this.loadAllData();
  },
  beforeUnmount() {
    window.removeEventListener("auth-changed", this.syncAuth);
  },
};
</script>

<style scoped>
/* Staff KPI Stat Cards */
.stat-card {
  border-radius: 14px;
}

.stat-label {
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.stat-value {
  font-size: 1.85rem;
  font-weight: 700;
  line-height: 1.25;
  margin: 2px 0;
}

.stat-link {
  font-size: 0.76rem;
  font-weight: 600;
}

.text-warning-dark {
  color: #b45309;
}

.stat-icon-circle {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.bg-soft-blue {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.bg-soft-emerald {
  background-color: #d1fae5;
  color: #059669;
}

.bg-soft-sky {
  background-color: #e0f2fe;
  color: #0284c7;
}

.bg-soft-amber {
  background-color: #fef3c7;
  color: #d97706;
}

/* Reader / Guest Hero Banner */
.lib-hero-banner {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #1e293b 100%);
  color: #f8fafc;
  border-radius: 16px;
  padding: 28px 32px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
  position: relative;
  overflow: hidden;
}

.hero-kicker {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.14);
  padding: 4px 12px;
  border-radius: 999px;
}

.hero-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #ffffff;
}

.hero-desc {
  color: #cbd5e1;
  font-size: 0.92rem;
  max-width: 640px;
}

/* Editorial Book Cards */
.book-card {
  border-radius: 14px;
}

.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.1);
}

.book-cover-strip {
  padding: 14px 16px 22px;
  position: relative;
  overflow: hidden;
  min-height: 76px;
}

.book-cover-showcase {
  position: relative;
  height: 220px;
  overflow: hidden;
  background-color: #1e293b;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px 14px;
}

.book-cover-blur-bg {
  position: absolute;
  inset: -14px;
  background-size: cover;
  background-position: center;
  filter: blur(14px) brightness(0.68);
  transform: scale(1.08);
  z-index: 1;
}

.book-cover-top-badges {
  position: absolute;
  top: 10px;
  left: 12px;
  right: 12px;
  z-index: 3;
}

.book-cover-real-img {
  position: relative;
  z-index: 2;
  max-height: 168px;
  max-width: 135px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.42);
  border: 2px solid rgba(255, 255, 255, 0.78);
  transition: transform 0.22s ease;
}

.book-card:hover .book-cover-real-img {
  transform: scale(1.04);
}

.detail-book-cover {
  width: 126px;
  height: 176px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.16);
  border: 1px solid #e2e8f0;
}

.borrow-book-thumb {
  width: 44px;
  height: 60px;
  object-fit: cover;
  border-radius: 5px;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.15);
}

.book-cover-watermark {
  position: absolute;
  right: 14px;
  bottom: -10px;
  font-size: 3.1rem;
  color: rgba(255, 255, 255, 0.14);
  pointer-events: none;
}

.book-code-chip {
  background: rgba(15, 23, 42, 0.45);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  letter-spacing: 0.04em;
}

.book-stock-chip {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}

.stock-available {
  background: rgba(255, 255, 255, 0.92);
  color: #065f46;
}

.stock-empty {
  background: rgba(254, 226, 226, 0.95);
  color: #991b1b;
}

.book-title-clamp {
  font-size: 1.06rem;
  line-height: 1.38;
  min-height: 2.75rem;
}

.book-meta-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.book-meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: #64748b;
}

.book-meta-item i {
  width: 14px;
  text-align: center;
  color: #94a3b8;
}

.book-price {
  font-size: 1.05rem;
  font-weight: 700;
  color: #b45309;
}

.bg-light-subtle {
  background-color: #fafaf9;
}

/* Modal Detail Rows */
.detail-grid {
  background: #f8fafc;
  border-radius: 10px;
  padding: 8px 16px;
  border: 1px solid #e2e8f0;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 0;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.9rem;
}

.detail-label {
  color: #64748b;
  font-weight: 500;
}

.detail-val {
  color: #0f172a;
  font-weight: 600;
  text-align: right;
}

.borrow-book-summary {
  background: #f8fafc;
  border-left: 4px solid #2563eb;
  border-radius: 8px;
  padding: 12px 14px;
}
</style>
