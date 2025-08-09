const router = require("express").Router();
const { protect } = require("../middlewares/auth.middleware");
const { reportBlog, getReports } = require("../controllers/report.controller");

router.post("/:blogId", protect, reportBlog);
router.get("/", protect, getReports); // admin only

module.exports = router;
