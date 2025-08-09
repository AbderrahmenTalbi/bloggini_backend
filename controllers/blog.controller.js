const {
  Blog,
  User,
  Like,
  Comment,
  Category,
  Tag,
  Image,
} = require("../models");
const { Op } = require("sequelize");

exports.createBlog = async (req, res) => {
  try {
    // Get Cloudinary URLs from uploaded files
    const imageUrls = req.files?.map((file) => file.path) || [];

    // Parse tags
    let tags = [];
    if (req.body.tags) {
      tags =
        typeof req.body.tags === "string"
          ? req.body.tags.split(",").map((t) => t.trim())
          : Array.isArray(req.body.tags)
            ? req.body.tags
            : [];
    }

    // Create blog
    const blog = await Blog.create({
      title: req.body.title,
      content: req.body.content,
      categoryId: req.body.categoryId,
      isPublic: req.body.isPublic === "true",
      allowComments: req.body.allowComments === "true",
      status: req.body.status,
      UserId: req.user.id,
    });

    // Add images to blog
    if (imageUrls.length > 0) {
      await Image.bulkCreate(
        imageUrls.map((url) => ({
          url, // Cloudinary URL
          BlogId: blog.id,
          type: "blog",
        }))
      );
    }

    // Add tags
    if (tags.length > 0) {
      const tagInstances = await Promise.all(
        tags.map((tagName) =>
          Tag.findOrCreate({
            where: { name: tagName.toLowerCase().trim() },
          })
        )
      );
      await blog.setTags(tagInstances.map(([tag]) => tag));
    }

    // Return complete data
    const result = await Blog.findByPk(blog.id, {
      include: [
        { model: Image, as: "images" },
        { model: Tag, as: "tags" },
      ],
    });

    res.status(201).json(result);
  } catch (error) {
    console.error("Create blog error:", error);
    res.status(500).json({ message: error.message || "Failed to create blog" });
  }
};

exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.findAll({
      where: { UserId: req.user.id },
      include: [
        { model: User, as: "author", attributes: ["id", "username"] },
        { model: Category, as: "blogCategory" },
        { model: Tag, as: "tags" },
        // Add this association to include images
        {
          model: Image,
          as: "images",
          attributes: ["id", "url"],
          where: { type: "blog" },
        },
      ],
    });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllBlogs = async (req, res) => {
  try {
    const {
      search,
      isPublic,
      page = 1,
      limit = 10,
      userId,
      categoryId,
      tag,
    } = req.query;

    const where = {};

    if (isPublic !== undefined) {
      where.isPublic = isPublic === "true";
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } },
      ];
    }

    if (userId) {
      where.UserId = userId;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const include = [
      { model: User, as: "author", attributes: ["id", "username", "avatar"] },
      { model: Category, as: "blogCategory", attributes: ["id", "name"] },
      {
        model: Tag,
        as: "tags",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
      // Add this association to include images
      {
        model: Image,
        as: "images",
        attributes: ["id", "url"],
        where: { type: "blog" }, // Only get blog images
        required: false, // Make it a LEFT JOIN
      },
    ];

    if (tag) {
      include.push({
        model: Tag,
        where: { name: tag },
        required: true,
      });
    }

    const blogs = await Blog.findAndCountAll({
      where,
      include,
      offset: (page - 1) * limit,
      limit: parseInt(limit),
      order: [["createdAt", "DESC"]],
    });

    res.json({
      total: blogs.count,
      page: parseInt(page),
      pages: Math.ceil(blogs.count / limit),
      blogs: blogs.rows,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching blogs", error: err.message });
  }
};

exports.getOneBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id, {
    include: [
      { model: User, as: "author", attributes: ["id", "username", "avatar"] },
      { model: Category, as: "blogCategory", attributes: ["id", "name"] },
      { model: Tag, as: "tags", through: { attributes: [] } },
      // Add this association to include images
      {
        model: Image,
        as: "images",
        attributes: ["id", "url"],
        where: { type: "blog" },
      },
    ],
  });

  if (!blog) return res.status(404).json({ message: "Not found" });
  res.json(blog);
};

exports.updateBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog || (req.user.id !== blog.UserId && req.user.role !== "admin"))
    return res.status(403).json({ message: "Forbidden" });

  const {
    title,
    content,
    isPublic,
    allowComments,
    categoryId,
    tags = [],
  } = req.body;

  await blog.update({
    title,
    content,
    isPublic,
    allowComments,
    imageUrl: req.file?.path || blog.imageUrl,
    categoryId: categoryId || blog.categoryId,
  });

  if (Array.isArray(tags)) {
    const tagInstances = await Promise.all(
      tags.map(async (tagName) => {
        const [tag] = await Tag.findOrCreate({ where: { name: tagName } });
        return tag;
      })
    );
    await blog.setTags(tagInstances);
  }

  res.json(blog);
};

exports.likeBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  await blog.addLiker(req.user.id);
  res.json({ message: "Liked" });
};

exports.unlikeBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  await blog.removeLiker(req.user.id);
  res.json({ message: "Unliked" });
};

exports.addComment = async (req, res) => {
  const { content, parentId } = req.body;
  const blog = await Blog.findByPk(req.params.id);

  if (!blog || blog.allowComments === false) {
    return res.status(403).json({ message: "Comments not allowed" });
  }

  if (parentId) {
    const parentComment = await Comment.findByPk(parentId);
    if (!parentComment) {
      return res.status(404).json({ message: "Parent comment not found" });
    }
  }

  const comment = await Comment.create({
    content,
    UserId: req.user.id,
    BlogId: blog.id,
    parentId: parentId || null,
  });

  res.status(201).json(comment);
};

exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: {
        BlogId: req.params.id,
        parentId: null, // top-level only
      },
      include: [
        {
          model: User,
          as: "User", // This should match your association
          attributes: ["id", "username", "avatar"],
        },
        {
          model: Comment,
          as: "replies",
          include: [
            {
              model: User,
              as: "User",
              attributes: ["id", "username", "avatar"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(comments);
  } catch (error) {
    console.error("Error fetching comments:", error);
    res
      .status(500)
      .json({ message: "Failed to fetch comments", error: error.message });
  }
};

exports.deleteBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  if (blog.UserId !== req.user.id && req.user.role !== "admin")
    return res
      .status(403)
      .json({ message: "Only author or admin can delete this blog" });

  await blog.destroy();
  res.json({ message: "Deleted" });
};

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
      include: [{ model: User, attributes: ["id", "username"] }],
    },
  });

  res.json(user.bookmarkedBlogs);
};

exports.checkLikeStatus = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    const like = await Like.findOne({
      where: {
        BlogId: blog.id,
        UserId: req.user.id,
      },
    });

    res.json({ isLiked: !!like });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
