// routes/category.routes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/auth.middleware");
const {
  createCategory,
  getAllCategories,
} = require("../controllers/category.controller");

router.post("/", protect, createCategory);
router.get("/", getAllCategories);

module.exports = router;
