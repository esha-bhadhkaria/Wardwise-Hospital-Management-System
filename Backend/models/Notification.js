const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["emergency", "low_stock", "maintenance", "lab_request", "task", "general"],
      required: true,
    },
    userId: {
      type: String, // target staffId (private)
    },
    role: {
      type: String, // target role (shared, e.g., "nurse")
    },
    room: {
      type: String, // target room (shared, e.g., "A101")
    },
    readBy: {
      type: [String], // staffIds who marked this notification as read
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
