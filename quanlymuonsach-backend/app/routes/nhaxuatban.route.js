const express = require("express");
const nxb = require("../controllers/nhaxuatban.controller");
const { requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router
  .route("/")
  .get(nxb.findAll)
  .post(requireStaff, nxb.create)
  .delete(requireStaff, nxb.deleteAll);

router
  .route("/:id")
  .get(nxb.findOne)
  .put(requireStaff, nxb.update)
  .delete(requireStaff, nxb.delete);

module.exports = router;
