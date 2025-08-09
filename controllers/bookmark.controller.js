const { Blog, User, Bookmark } = require("../models");

exports.bookmarkBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  await blog.addBookmarker(req.user.id);
  res.json({ message: "Bookmarked" });
};

exports.unbookmarkBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  await blog.removeBookmarker(req.user.id);
  res.json({ message: "Unbookmarked" });
};

exports.getBookmarkedBlogs = async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: {
      model: Blog,
      as: "bookmarkedBlogs",
      include: [{ model: User, as: "author", attributes: ["id", "username"] }],
    },
  });

  res.json(user.bookmarkedBlogs);
};

exports.checkBookmarkStatus = async (req, res) => {
  try {
    console.log(
      "Checking bookmark for blog:",
      req.params.id,
      "user:",
      req.user.id
    );

    const bookmark = await Bookmark.findOne({
      where: {
        blogId: req.params.id,
        userId: req.user.id,
      },
    });

    console.log("Found bookmark:", bookmark);

    res.json({
      isBookmarked: !!bookmark,
    });
  } catch (error) {
    console.error("Detailed error:", {
      message: error.message,
      stack: error.stack,
      params: req.params,
      user: req.user,
    });
    res.status(500).json({
      message: "Error checking bookmark status",
      error: error.message,
    });
  }
};
