const express = require("express");
const nhanvien = require("../controllers/nhanvien.controller");
const { requireStaff, requireAdmin } = require("../middlewares/auth.middleware");

const router = express.Router();

router.route("/login").post(nhanvien.login);
router.route("/forgot-password").post(nhanvien.forgotPassword);
router.route("/reset-password").post(nhanvien.resetPassword);

router
  .route("/")
  .get(requireStaff, nhanvien.findAll)
  .post(requireAdmin, nhanvien.create)
  .delete(requireAdmin, nhanvien.deleteAll);

router
  .route("/:id")
  .get(requireStaff, nhanvien.findOne)
  .put(requireAdmin, nhanvien.update)
  .delete(requireAdmin, nhanvien.delete);

module.exports = router;
