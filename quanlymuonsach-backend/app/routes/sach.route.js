const express = require("express");
const sach = require("../controllers/sach.controller");
const { requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router
  .route("/")
  .get(sach.findAll)
  .post(requireStaff, sach.create)
  .delete(requireStaff, sach.deleteAll);

router
  .route("/:id")
  .get(sach.findOne)
  .put(requireStaff, sach.update)
  .delete(requireStaff, sach.delete);

module.exports = router;
