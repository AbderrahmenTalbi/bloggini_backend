const router = require("express").Router();
const {
  bookmarkBlog,
  unbookmarkBlog,
  getBookmarkedBlogs,
  checkBookmarkStatus,
} = require("../controllers/bookmark.controller");
const { protect } = require("../middlewares/auth.middleware");

router.post("/:id", protect, bookmarkBlog);
router.delete("/:id", protect, unbookmarkBlog);
router.get("/:id/status", protect, checkBookmarkStatus);
router.get("/", protect, getBookmarkedBlogs);

module.exports = router;
