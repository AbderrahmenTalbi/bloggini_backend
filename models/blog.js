module.exports = (sequelize, DataTypes) => {
  const Blog = sequelize.define("Blog", {
    title: { type: DataTypes.STRING, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    isPublic: { type: DataTypes.BOOLEAN, defaultValue: true },
    allowComments: { type: DataTypes.BOOLEAN, defaultValue: true },
    status: {
      type: DataTypes.ENUM("draft", "published"),
      defaultValue: "draft",
    },
    // Remove imageUrl (now handled by Image model)
  });

  Blog.associate = (models) => {
    Blog.hasMany(models.Image, { 
      as: "images",
      scope: { type: "blog" } // Only blog images
    });
  };

  return Blog;
};