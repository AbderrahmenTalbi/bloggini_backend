module.exports = (sequelize, DataTypes) => {
  const Report = sequelize.define("Report", {
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "reviewed"),
      defaultValue: "pending",
    },
  });
  return Report;
};
