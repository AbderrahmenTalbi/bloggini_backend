const router = require("express").Router();
const { protect } = require("../middlewares/auth.middleware");
const { getLikes } = require("../controllers/like.controller");

router.get("/", protect, getLikes);

module.exports = router;