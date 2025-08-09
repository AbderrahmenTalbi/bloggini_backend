module.exports = (sequelize, DataTypes) => {
  const Like = sequelize.define(
    "Like",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
    },
    {
      timestamps: true, // Add createdAt and updatedAt
    }
  );

  // Remove the associate function - we'll handle associations in models/index.js
  return Like;
};
