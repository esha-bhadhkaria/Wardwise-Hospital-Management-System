const Notification = require("../models/Notification");

// GET NOTIFICATIONS FOR LOGGED IN USER
const getNotifications = async (req, res) => {
  try {
    const { staffId, role, assignedRoom } = req.user;

    const queries = [];
    if (staffId) queries.push({ userId: staffId });
    if (role) queries.push({ role });
    if (assignedRoom) queries.push({ room: assignedRoom });

    if (queries.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: []
      });
    }

    const notifications = await Notification.find({
      $or: queries
    })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// MARK SINGLE NOTIFICATION AS READ
const markAsRead = async (req, res) => {
  try {
    const { id } = req.body;
    const { staffId } = req.user;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Notification ID is required",
      });
    }

    // Read state is tracked per staff member so one recipient does not mark it read for everyone.
    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    if (!notification.readBy.includes(staffId)) {
      notification.readBy.push(staffId);
      await notification.save();
    }

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// MARK ALL NOTIFICATIONS AS READ
const markAllAsRead = async (req, res) => {
  try {
    const { staffId, role, assignedRoom } = req.user;

    const queries = [];
    if (staffId) queries.push({ userId: staffId });
    if (role) queries.push({ role });
    if (assignedRoom) queries.push({ room: assignedRoom });

    if (queries.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No notifications to read",
      });
    }

    const result = await Notification.updateMany(
      {
        $or: queries,
        readBy: { $ne: staffId },
      },
      {
        $addToSet: { readBy: staffId },
      }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
