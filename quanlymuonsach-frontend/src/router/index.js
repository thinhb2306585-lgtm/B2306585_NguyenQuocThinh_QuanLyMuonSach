import { createWebHistory, createRouter } from "vue-router";
import TrangChu from "@/views/TrangChu.vue";
import AuthService from "@/services/auth.service";

const routes = [
  {
    path: "/",
    name: "trangchu",
    component: TrangChu,
  },
  {
    path: "/lich-su-muon",
    name: "docgia.history",
    component: () => import("@/views/LichSuMuonView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["docgia"] },
  },
  {
    path: "/sach",
    name: "sach.list",
    component: () => import("@/views/SachView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["nhanvien"] },
  },
  {
    path: "/nhaxuatban",
    name: "nxb.list",
    component: () => import("@/views/NhaXuatBanView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["nhanvien"] },
  },
  {
    path: "/docgia",
    name: "docgia.list",
    component: () => import("@/views/DocGiaView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["nhanvien"] },
  },
  {
    path: "/muonsach",
    name: "muonsach.list",
    component: () => import("@/views/MuonSachView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["nhanvien"] },
  },
  {
    path: "/nhanvien",
    name: "nhanvien.list",
    component: () => import("@/views/NhanVienView.vue"),
    meta: { requiresAuth: true, allowedRoles: ["nhanvien"], requiresAdmin: true },
  },
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/LoginView.vue"),
  },
  {
    path: "/:pathMatch(.*)*",
    name: "notfound",
    component: () => import("@/views/NotFound.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Navigation Guard phân quyền chặt chẽ theo vai trò
router.beforeEach((to, _from, next) => {
  const role = AuthService.getRole();

  if (to.meta.requiresAuth) {
    if (role === "guest") {
      return next({
        name: "login",
        query: { redirect: to.fullPath, reason: "auth_required" },
      });
    }
    if (to.meta.allowedRoles && !to.meta.allowedRoles.includes(role)) {
      return next({
        name: "trangchu",
        query: { denied: "1" },
      });
    }
    if (to.meta.requiresAdmin && !AuthService.isAdmin()) {
      return next({
        name: "trangchu",
        query: { denied: "1" },
      });
    }
  }

  return next();
});

export default router;
