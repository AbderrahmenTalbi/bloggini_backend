const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/admin.middleware");
const { getDashboardStats } = require("../controllers/admin.controller");
const { promoteToAdmin } = require("../controllers/user.controller");

router.get("/dashboard", protect, isAdmin, getDashboardStats);
router.patch("/users/:id/promote", protect, isAdmin, promoteToAdmin);

module.exports = router;
