const express = require("express");
const router = express.Router();
const { uploadAvatar } = require("../middlewares/upload.middleware");
const {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");

router.post("/register", uploadAvatar, register);
router.post("/login", login);
router.get("/verify/:token", verifyEmail);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;