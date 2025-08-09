const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const db = {};

// Import and initialize all models
db.User = require("./user")(sequelize, DataTypes);
db.Blog = require("./blog")(sequelize, DataTypes);
db.Like = require("./Like.model")(sequelize, DataTypes);
db.Comment = require("./comment")(sequelize, DataTypes);
db.Category = require("./category.model")(sequelize, DataTypes);
db.Tag = require("./tag.model")(sequelize, DataTypes);
db.Bookmark = require("./Bookmark")(sequelize, DataTypes);
db.Report = require("./report.model")(sequelize, DataTypes);
db.Notification = require("./notification.model")(sequelize, DataTypes);
db.Image = require("./image.model")(sequelize, DataTypes);

// ====================== ASSOCIATIONS ====================== //

// Blog Associations
db.Blog.belongsTo(db.User, {
  foreignKey: "UserId",
  as: "author",
});

db.Blog.belongsTo(db.Category, {
  foreignKey: "categoryId",
  as: "blogCategory",
});

db.Blog.belongsToMany(db.Tag, {
  through: "BlogTags",
  foreignKey: "blogId",
  otherKey: "tagId",
  as: "tags",
});

db.Tag.belongsToMany(db.Blog, {
  through: "BlogTags",
  foreignKey: "tagId",
  otherKey: "blogId",
  as: "blogs",
});

// Like Associations (Many-to-Many through Like model)
db.User.belongsToMany(db.Blog, {
  through: db.Like,
  as: "LikedBlogs",
  foreignKey: "UserId",
  otherKey: "BlogId",
});

db.Blog.belongsToMany(db.User, {
  through: db.Like,
  as: "Likers",
  foreignKey: "BlogId",
  otherKey: "UserId",
});

// Bookmark Associations
db.User.belongsToMany(db.Blog, {
  through: db.Bookmark,
  as: "bookmarkedBlogs",
  foreignKey: "UserId",
});

db.Blog.belongsToMany(db.User, {
  through: db.Bookmark,
  as: "bookmarkers",
  foreignKey: "BlogId",
});

// Comment Associations
db.Comment.belongsTo(db.Comment, {
  as: "parent",
  foreignKey: "parentId",
});

db.Comment.hasMany(db.Comment, {
  as: "replies",
  foreignKey: "parentId",
});

db.Comment.belongsTo(db.User);
db.Comment.belongsTo(db.Blog);
db.Blog.hasMany(db.Comment);
db.User.hasMany(db.Comment);

// User Subscriptions (Self-referential)
db.User.belongsToMany(db.User, {
  through: "Subscription",
  as: "subscribers",
  foreignKey: "authorId",
  otherKey: "followerId",
});

db.User.belongsToMany(db.User, {
  through: "Subscription",
  as: "following",
  foreignKey: "followerId",
  otherKey: "authorId",
});

// Image Associations
db.Image.belongsTo(db.Blog);

// Report Associations
db.Report.belongsTo(db.User);
db.Report.belongsTo(db.Blog);

// Notification Associations
db.Notification.belongsTo(db.User, {
  foreignKey: "UserId",
});
db.User.hasMany(db.Notification);

// ====================== FINAL SETUP ====================== //

// Call associate on all models (if they have associate function)
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

db.syncDB = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log("✅ Database synchronized successfully");
  } catch (error) {
    console.error("❌ Database sync failed:", error);
    throw error;
  }
};

module.exports = db;
