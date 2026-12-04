import axios from "axios";
import AuthService from "./auth.service";

const commonConfig = {
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

export default (baseURL) => {
  const client = axios.create({
    baseURL,
    ...commonConfig,
  });

  // Tự động đính kèm JWT Token, vai trò & mã người dùng hiện tại vào mỗi request gửi lên Backend
  client.interceptors.request.use((config) => {
    const token = AuthService.getToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    config.headers["x-user-role"] = AuthService.getRole();
    const userId = AuthService.getUserId();
    if (userId) {
      config.headers["x-user-id"] = userId;
    }
    return config;
  });

  // Tự động đăng xuất & điều hướng về trang đăng nhập khi JWT hết hạn hoặc không hợp lệ
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const url = error.config?.url || "";
      const isAuthEndpoint =
        url.includes("/login") ||
        url.includes("/forgot-password") ||
        url.includes("/reset-password");

      if (status === 401 && !isAuthEndpoint && AuthService.getRole() !== "guest") {
        AuthService.logout();
        window.dispatchEvent(new Event("session-expired"));
      }
      return Promise.reject(error);
    }
  );

  return client;
};
