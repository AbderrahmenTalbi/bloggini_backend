const { User } = require("../models");

exports.subscribe = async (req, res) => {
  const author = await User.findByPk(req.params.authorId);
  if (!author) return res.status(404).json({ message: "User not found" });

  const subscriber = await User.findByPk(req.user.id); // get full Sequelize instance

  await subscriber.addFollowing(author); // belongsToMany setup
  res.json({ message: "Subscribed" });
};

exports.unsubscribe = async (req, res) => {
  const author = await User.findByPk(req.params.authorId);
  if (!author) return res.status(404).json({ message: "User not found" });

  const subscriber = await User.findByPk(req.user.id);
  await subscriber.removeFollowing(author);
  res.json({ message: "Unsubscribed" });
};

exports.getFollowers = async (req, res) => {
  const author = await User.findByPk(req.user.id);
  const followers = await author.getSubscribers();
  res.json(followers);
};

exports.getFollowing = async (req, res) => {
  const subscriber = await User.findByPk(req.user.id);
  const following = await subscriber.getFollowing();
  res.json(following);
};
