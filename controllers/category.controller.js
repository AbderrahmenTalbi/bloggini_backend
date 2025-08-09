const { Category } = require("../models");

exports.createCategory = async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === "") {
    return res.status(400).json({ message: "Category name is required" });
  }

  try {
    const [category, created] = await Category.findOrCreate({
      where: { name: name.trim() },
    });

    if (!created) {
      return res.status(409).json({ message: "Category already exists" });
    }

    res.status(201).json(category);
  } catch (err) {
    console.error("Error creating category:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllCategories = async (_req, res) => {
  try {
    const categories = await Category.findAll({
      order: [["id", "DESC"]],
    });
    res.status(200).json(categories);
  } catch (err) {
    console.error("Error getting categories:", err);
    res.status(500).json({ message: "Server error" });
  }
};
