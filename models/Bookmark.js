const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

module.exports = (sequelize, DataTypes) => {
  const Bookmark = sequelize.define("Bookmark", {}, { timestamps: false });
  return Bookmark;
};
