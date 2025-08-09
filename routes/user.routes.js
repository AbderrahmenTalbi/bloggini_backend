const express = require("express");
const router = express.Router();
const { uploadAvatar } = require("../middlewares/upload.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { updateAvatar, getProfile } = require("../controllers/user.controller");

router.patch("/avatar", protect, uploadAvatar, updateAvatar);
router.get("/me", protect, getProfile);

module.exports = router;
