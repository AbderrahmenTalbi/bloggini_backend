const { Report, User, Blog } = require("../models");

exports.reportBlog = async (req, res) => {
  const report = await Report.create({
    reason: req.body.reason,
    BlogId: req.params.blogId,
    UserId: req.user.id,
  });
  res.status(201).json(report);
};

exports.getReports = async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const reports = await Report.findAll({ include: [User, Blog] });
  res.json(reports);
};
