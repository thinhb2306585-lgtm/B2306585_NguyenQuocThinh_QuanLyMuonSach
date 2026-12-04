const config = {
  app: {
    port: process.env.PORT || 3000,
  },
  db: {
    uri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/QuanLyMuonSach",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "qlms_ct449_jwt_secret_key_2026",
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  },
};

module.exports = config;
