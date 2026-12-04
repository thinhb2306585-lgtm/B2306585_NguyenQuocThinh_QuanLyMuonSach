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

  // Tự động đính kèm vai trò & mã người dùng hiện tại vào mỗi request gửi lên Backend
  client.interceptors.request.use((config) => {
    config.headers["x-user-role"] = AuthService.getRole();
    const userId = AuthService.getUserId();
    if (userId) {
      config.headers["x-user-id"] = userId;
    }
    return config;
  });

  return client;
};
