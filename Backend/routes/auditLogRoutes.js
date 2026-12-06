const express = require("express");

const router = express.Router();

const {
  getAuditLogs,
  getSingleAuditLog,
  exportAuditLogs,
} = require("../controllers/auditLogController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// EXPORT AUDIT LOGS

router.get(
  "/export",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  exportAuditLogs
);

// GET ALL AUDIT LOGS

router.get(
  "/",
  protect,
  getAuditLogs
);

// GET SINGLE AUDIT LOG

router.get(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  getSingleAuditLog
);

module.exports = router;