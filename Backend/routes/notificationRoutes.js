const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

// GET ALL NOTIFICATIONS
router.get("/", protect, getNotifications);

// MARK SINGLE AS READ
router.put("/read", protect, markAsRead);

// MARK ALL AS READ
router.put("/read-all", protect, markAllAsRead);

module.exports = router;
