module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define("Notification", {
    message: DataTypes.STRING,
    read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    UserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "Users",
        key: "id",
      },
    },
  });

  Notification.associate = function (models) {
    Notification.belongsTo(models.User, { foreignKey: "UserId" });
  };

  return Notification;
};
