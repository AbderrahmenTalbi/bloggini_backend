const router = require("express").Router();
const { protect } = require("../middlewares/auth.middleware");
const {
  getNotifications,
  markAsRead,
} = require("../controllers/notification.controller");

router.get("/", protect, getNotifications);
router.patch("/:id/read", protect, markAsRead);

module.exports = router;
