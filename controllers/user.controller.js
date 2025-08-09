// controllers/user.controller.js
const cloudinary = require("../config/cloudinary");
const pool = require("../config/db");
const { User } = require("../models");

exports.updateAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No avatar image uploaded" });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "avatars",
    });

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.avatar = result.secure_url;
    await user.save();

    res
      .status(200)
      .json({ message: "Avatar updated", avatar: result.secure_url });
  } catch (err) {
    console.error("Error updating avatar:", err);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "username", "email", "role", "avatar"],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error getting profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.promoteToAdmin = async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.role === "admin") {
    return res.status(400).json({ message: "User is already an admin" });
  }

  user.role = "admin";
  await user.save();

  res.json({ message: "User promoted to admin", user });
};
