const { User, Blog } = require("../models");

exports.getDashboardStats = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "username", "email", "role", "createdAt"],
    });
    const blogs = await Blog.findAll({
      include: ["author"],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      usersCount: users.length,
      blogsCount: blogs.length,
      recentUsers: users.slice(-5),
      recentBlogs: blogs.slice(-5),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching dashboard", error: error.message });
  }
};
