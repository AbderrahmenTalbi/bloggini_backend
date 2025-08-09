const db = require("../models"); // Import the models correctly

exports.getNotifications = async (req, res) => {
  try {
    const notifs = await db.Notification.findAll({
      where: { UserId: req.user.id },
      order: [["createdAt", "DESC"]], // Newest first
    });
    res.json(notifs);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notif = await db.Notification.findOne({
      where: { id: req.params.id, UserId: req.user.id },
    });

    if (!notif)
      return res.status(404).json({ message: "Notification not found" });

    await notif.update({ read: true });
    res.json({ message: "Marked as read", notification: notif });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ message: "Failed to update notification" });
  }
};
