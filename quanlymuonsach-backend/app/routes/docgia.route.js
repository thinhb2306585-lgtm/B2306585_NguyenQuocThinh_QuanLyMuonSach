const express = require("express");
const docgia = require("../controllers/docgia.controller");
const {
  requireStaff,
  requireLoggedIn,
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.route("/login").post(docgia.login);
router.route("/forgot-password").post(docgia.forgotPassword);
router.route("/reset-password").post(docgia.resetPassword);

// POST /api/docgia cho phép cả khách tự đăng ký tài khoản Độc giả và Nhân viên thêm độc giả
router
  .route("/")
  .get(requireStaff, docgia.findAll)
  .post(docgia.create)
  .delete(requireStaff, docgia.deleteAll);

// GET / PUT /:id cho phép Nhân viên hoặc chính Độc giả đó tự xem/sửa hồ sơ cá nhân
router
  .route("/:id")
  .get(requireLoggedIn, docgia.findOne)
  .put(requireLoggedIn, docgia.update)
  .delete(requireStaff, docgia.delete);

module.exports = router;
