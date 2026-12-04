const express = require("express");
const muonsach = require("../controllers/muonsach.controller");
const {
  requireStaff,
  requireLoggedIn,
} = require("../middlewares/auth.middleware");

const router = express.Router();

router
  .route("/")
  .get(requireLoggedIn, muonsach.findAll)
  .post(requireLoggedIn, muonsach.create)
  .delete(requireStaff, muonsach.deleteAll);

router
  .route("/:id")
  .get(requireLoggedIn, muonsach.findOne)
  .put(requireStaff, muonsach.update)
  .delete(requireLoggedIn, muonsach.delete);

module.exports = router;
