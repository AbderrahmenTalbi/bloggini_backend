const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth.middleware");
const {
  subscribe,
  unsubscribe,
  getFollowers,
  getFollowing,
} = require("../controllers/subscription.controller");

router.post("/:authorId", protect, subscribe);
router.delete("/:authorId", protect, unsubscribe);
router.get("/me/followers", protect, getFollowers);
router.get("/me/following", protect, getFollowing);

module.exports = router;
