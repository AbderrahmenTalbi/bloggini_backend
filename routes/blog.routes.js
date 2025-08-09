const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth.middleware");
const { uploadBlogImages } = require("../middlewares/upload.middleware");
const {
  createBlog,
  getAllBlogs,
  getMyBlogs,
  getOneBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  unlikeBlog,
  checkLikeStatus,
  addComment,
  getComments,
} = require("../controllers/blog.controller");

router.get("/", getAllBlogs);
router.get("/:id", getOneBlog);
router.get("/my/blogs", protect, getMyBlogs);
router.post("/", uploadBlogImages, protect, createBlog);
router.put("/:id", protect, uploadBlogImages, updateBlog);
router.delete("/:id", protect, deleteBlog);
router.post("/:id/like", protect, likeBlog);
router.post("/:id/unlike", protect, unlikeBlog);
router.get("/:id/like-status", protect, checkLikeStatus);
router.post("/:id/comments", protect, addComment);
router.get("/:id/comments", getComments);

module.exports = router;
