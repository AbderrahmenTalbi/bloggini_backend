module.exports = (sequelize, DataTypes) => {
  const Image = sequelize.define("Image", {
    url: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isUrl: true },
    },
    type: {
      type: DataTypes.ENUM("avatar", "blog"),
      defaultValue: "blog",
    },
    // Explicit foreign keys (for clarity)
    BlogId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Can be null if image is an avatar
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Can be null if image is for a blog
    },
  });

  return Image;
};
