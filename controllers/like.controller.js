const db = require("../models");

exports.getLikes = async (req, res) => {
  try {
    const likes = await db.Like.findAll({
      where: { UserId: req.user.id },
      include: [
        {
          model: db.Blog,
          as: "Blog", // Use the default association name
          include: [
            {
              model: db.User,
              as: "author",
              attributes: ["id", "username"],
            },
          ],
        },
      ],
    });

    res.json(likes);
  } catch (error) {
    console.error("Error fetching likes:", error);
    res.status(500).json({
      message: "Failed to fetch likes",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
