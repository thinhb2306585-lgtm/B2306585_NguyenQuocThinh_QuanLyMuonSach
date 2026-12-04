<template>
  <div id="app" class="app-shell">
    <AppHeader />

    <!-- Cảnh báo nếu Backend chưa bật hoặc đang chạy nhầm server Contactbook cũ -->
    <div v-if="backendError" class="container mt-3">
      <div class="alert alert-danger shadow-sm mb-0">
        <div class="d-flex justify-content-between align-items-center flex-wrap">
          <div>
            <h6 class="font-weight-bold mb-1">
              <i class="fas fa-exclamation-triangle mr-2"></i>Chưa kết nối được với Backend Quản Lý Mượn Sách (Cổng 3000)!
            </h6>
            <div class="small">
              {{ backendError }}
              <br />
              Hãy kiểm tra Terminal 1: Tắt server <code>contactbook-backend</code> cũ (nếu đang chạy) và chạy lệnh:
              <code>cd D:\PTUDW\QuanLyMuonSach\quanlymuonsach-backend</code> rồi gõ <code>npm start</code>.
            </div>
          </div>
          <button class="btn btn-sm btn-danger mt-2 mt-md-0" @click="checkBackend">
            <i class="fas fa-sync-alt mr-1"></i> Thử kết nối lại
          </button>
        </div>
      </div>
    </div>

    <main class="container mt-4 pb-5 flex-grow-1">
      <router-view @api-error="checkBackend" />
    </main>

    <footer class="lib-footer mt-auto">
      <div class="container d-flex justify-content-center align-items-center flex-wrap small text-muted">
        <div>
          <i class="fas fa-book-open text-warning mr-1"></i>
          <strong>Thư Viện Số</strong> — Hệ thống Quản lý Mượn Sách
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import AppHeader from "@/components/AppHeader.vue";
import SachService from "@/services/sach.service";

export default {
  components: {
    AppHeader,
  },
  data() {
    return {
      backendError: "",
    };
  },
  methods: {
    async checkBackend() {
      try {
        await SachService.getAll();
        this.backendError = "";
      } catch (error) {
        if (error.response && error.response.status === 404) {
          this.backendError =
            "Cổng 3000 đang chạy server khác (có thể là contactbook-backend cũ) nên không có API /api/sach.";
        } else {
          this.backendError =
            "Server Backend ở cổng 3000 chưa được khởi động hoặc MongoDB chưa bật.";
        }
      }
    },
    onSessionExpired() {
      if (this.$route.name !== "login") {
        this.$router.push({
          name: "login",
          query: { reason: "session_expired" },
        });
      }
    },
  },
  watch: {
    $route() {
      if (this.backendError) {
        this.checkBackend();
      }
    },
  },
  mounted() {
    this.checkBackend();
    window.addEventListener("session-expired", this.onSessionExpired);
  },
  beforeUnmount() {
    window.removeEventListener("session-expired", this.onSessionExpired);
  },
};
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.lib-footer {
  background-color: #ffffff;
  border-top: 1px solid #e7e5e4;
  padding: 1rem 0;
}
</style>
