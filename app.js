require("dotenv").config();
const express = require("express");
const app = express();
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const { syncDB } = require("./models");
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/blogs", require("./routes/blog.routes"));
app.use("/api/user", require("./routes/user.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/bookmarks", require("./routes/bookmark.route"));
app.use("/api/subscriptions", require("./routes/subscription.routes"));
app.use("/api/reports", require("./routes/report.routes"));
app.use("/api/notifications", require("./routes/notification.routes"));
app.use("/api/likes", require("./routes/likes.route"));

app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Something went wrong" });
});

syncDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on http://localhost:${process.env.PORT}`);
  });
});
