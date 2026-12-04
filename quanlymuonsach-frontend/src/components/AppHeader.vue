<template>
  <nav class="navbar navbar-expand navbar-dark lib-navbar sticky-top">
    <div class="container d-flex flex-wrap align-items-center justify-content-between">
      <!-- Brand Logo -->
      <router-link to="/" class="navbar-brand d-flex align-items-center mr-4">
        <span class="brand-icon-box mr-2">
          <i class="fas fa-book-open"></i>
        </span>
        <div class="d-flex flex-column lh-1">
          <span class="brand-title">Thư Viện Số</span>
          <span class="brand-sub">Quản lý Mượn Sách</span>
        </div>
      </router-link>

      <!-- Navigation Links -->
      <ul class="navbar-nav mr-auto flex-row flex-wrap align-items-center">
        <li class="nav-item">
          <router-link
            :to="{ name: 'trangchu' }"
            class="nav-link lib-nav-link"
            exact-active-class="lib-nav-active"
          >
            <i class="fas fa-compass mr-1"></i> Tra cứu
          </router-link>
        </li>

        <li v-if="isDocGia" class="nav-item">
          <router-link
            :to="{ name: 'docgia.history' }"
            class="nav-link lib-nav-link"
            active-class="lib-nav-active"
          >
            <i class="fas fa-history mr-1"></i> Lịch sử & Hồ sơ
          </router-link>
        </li>

        <template v-if="isStaff">
          <li class="nav-item">
            <router-link
              :to="{ name: 'sach.list' }"
              class="nav-link lib-nav-link"
              active-class="lib-nav-active"
            >
              <i class="fas fa-book mr-1"></i> Sách
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              :to="{ name: 'nxb.list' }"
              class="nav-link lib-nav-link"
              active-class="lib-nav-active"
            >
              <i class="fas fa-building mr-1"></i> NXB
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              :to="{ name: 'docgia.list' }"
              class="nav-link lib-nav-link"
              active-class="lib-nav-active"
            >
              <i class="fas fa-users mr-1"></i> Độc giả
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              :to="{ name: 'muonsach.list' }"
              class="nav-link lib-nav-link"
              active-class="lib-nav-active"
            >
              <i class="fas fa-clipboard-check mr-1"></i> Mượn trả
            </router-link>
          </li>
          <li v-if="isAdmin" class="nav-item">
            <router-link
              :to="{ name: 'nhanvien.list' }"
              class="nav-link lib-nav-link"
              active-class="lib-nav-active"
            >
              <i class="fas fa-user-tie mr-1"></i> Nhân viên
            </router-link>
          </li>
        </template>
      </ul>

      <!-- User / Login Area -->
      <div class="navbar-nav ml-auto align-items-center mt-2 mt-lg-0">
        <template v-if="auth">
          <div class="user-pill mr-2 d-flex align-items-center">
            <span
              class="user-avatar mr-2"
              :class="isStaff ? 'avatar-staff' : 'avatar-reader'"
            >
              <i :class="isStaff ? 'fas fa-user-shield' : 'fas fa-user-graduate'"></i>
            </span>
            <div class="d-flex flex-column mr-1">
              <span class="user-name">{{ displayName }}</span>
              <span class="user-role">
                {{ roleLabel }}
              </span>
            </div>
          </div>
          <button
            class="btn btn-sm btn-logout"
            title="Đăng xuất khỏi hệ thống"
            @click="handleLogout"
          >
            <i class="fas fa-sign-out-alt"></i>
          </button>
        </template>
        <template v-else>
          <router-link
            :to="{ name: 'login' }"
            class="btn btn-sm btn-warning font-weight-bold px-3"
          >
            <i class="fas fa-sign-in-alt mr-1"></i> Đăng nhập / Đăng ký
          </router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script>
import AuthService from "@/services/auth.service";

export default {
  data() {
    return {
      auth: AuthService.getAuth(),
    };
  },
  computed: {
    isStaff() {
      return this.auth?.role === "nhanvien";
    },
    isAdmin() {
      return (
        this.auth?.role === "nhanvien" &&
        /(quản trị|admin)/i.test(String(this.auth?.user?.ChucVu || ""))
      );
    },
    isDocGia() {
      return this.auth?.role === "docgia";
    },
    roleLabel() {
      if (this.isStaff) {
        return this.auth?.user?.ChucVu || "Nhân viên thư viện";
      }
      return "Độc giả thành viên";
    },
    displayName() {
      if (!this.auth || !this.auth.user) return "";
      if (this.isStaff) {
        return `${this.auth.user.HoTenNV} (${this.auth.user.MSNV})`;
      }
      return `${this.auth.user.HoLot || ""} ${this.auth.user.Ten} (${this.auth.user.MaDocGia})`;
    },
  },
  methods: {
    syncAuth() {
      this.auth = AuthService.getAuth();
    },
    handleLogout() {
      AuthService.logout();
      this.$router.push({ name: "login" });
    },
  },
  mounted() {
    window.addEventListener("auth-changed", this.syncAuth);
  },
  beforeUnmount() {
    window.removeEventListener("auth-changed", this.syncAuth);
  },
};
</script>

<style scoped>
.lib-navbar {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 0.65rem 0;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.16);
}

.brand-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.brand-title {
  font-size: 1.02rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.15;
}

.brand-sub {
  font-size: 0.68rem;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 0.02em;
}

.lib-nav-link {
  color: #cbd5e1 !important;
  font-weight: 500;
  font-size: 0.87rem;
  padding: 0.45rem 0.8rem !important;
  border-radius: 9px;
  margin-right: 4px;
  transition: all 0.18s ease;
}

.lib-nav-link:hover {
  color: #ffffff !important;
  background-color: rgba(255, 255, 255, 0.08);
}

.lib-nav-active {
  color: #fbbf24 !important;
  background-color: rgba(245, 158, 11, 0.15) !important;
  font-weight: 600 !important;
}

.user-pill {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  padding: 4px 12px 4px 5px;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.avatar-staff {
  background-color: #f59e0b;
  color: #0f172a;
}

.avatar-reader {
  background-color: #38bdf8;
  color: #0f172a;
}

.user-name {
  font-size: 0.78rem;
  font-weight: 600;
  color: #f8fafc;
  line-height: 1.15;
}

.user-role {
  font-size: 0.66rem;
  color: #94a3b8;
  line-height: 1.1;
}

.btn-logout {
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 9px;
  padding: 0.4rem 0.65rem;
}

.btn-logout:hover {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}
</style>
