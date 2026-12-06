const AuditLog = require("../models/AuditLog");

// GET ALL LOGS

const getAuditLogs = async (req, res) => {
  try {
    const queryObject = {};

    if (req.query.action) {
      queryObject.action = req.query.action;
    }

    if (req.query.status) {
      queryObject.status = req.query.status;
    }

    // Patient-room terminals do not receive audit history.
    if (req.user && req.user.role === "patient_room") {
      return res.status(200).json({
        success: true,
        count: 0,
        totalLogs: 0,
        currentPage: 1,
        totalPages: 0,
        data: [],
      });
    }

    let result = AuditLog.find(queryObject);

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    const skip = (page - 1) * limit;

    result = result
      .sort("-timestamp")
      .skip(skip)
      .limit(limit);

    const totalLogs =
      await AuditLog.countDocuments(
        queryObject
      );

    const logs = await result;

    res.status(200).json({
      success: true,
      count: logs.length,
      totalLogs,
      currentPage: page,
      totalPages: Math.ceil(
        totalLogs / limit
      ),
      data: logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE LOG

const getSingleAuditLog = async (
  req,
  res
) => {
  try {
    const log =
      await AuditLog.findById(
        req.params.id
      );

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Log not found",
      });
    }

    res.status(200).json({
      success: true,
      data: log,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const exportAuditLogs = async (req, res) => {
  try {
    const queryObject = {};

    if (req.query.action) {
      queryObject.action = req.query.action;
    }

    if (req.query.status) {
      queryObject.status = req.query.status;
    }

    if (req.query.module) {
      queryObject.module = req.query.module;
    }

    if (req.query.search) {
      queryObject.$or = [
        { action: { $regex: req.query.search, $options: "i" } },
        { details: { $regex: req.query.search, $options: "i" } },
        { module: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const logs = await AuditLog.find(queryObject).sort("-timestamp");

    // Build CSV Content
    let csv = "Timestamp,User Name,User Email,Role,Action,Status,IP Address,User Agent,Details\n";

    logs.forEach((log) => {
      const timestamp = log.timestamp ? new Date(log.timestamp).toISOString() : log.createdAt ? new Date(log.createdAt).toISOString() : "";
      const userName = log.user?.name || log.performedBy?.name || "System";
      const userEmail = log.user?.email || log.performedBy?.staffId || "System";
      const userRole = log.user?.role || log.performedBy?.role || "System";
      const action = log.action || "";
      const status = log.status || "";
      const ip = log.ipAddress || "";
      const ua = log.userAgent ? log.userAgent.replace(/"/g, '""') : "";
      const details = log.errorMessage || log.details || "";

      // Escape embedded quotes and wrap text fields so commas do not break CSV columns.
      const escapedUserName = `"${userName.replace(/"/g, '""')}"`;
      const escapedUserEmail = `"${userEmail.replace(/"/g, '""')}"`;
      const escapedUserRole = `"${userRole.replace(/"/g, '""')}"`;
      const escapedAction = `"${action.replace(/"/g, '""')}"`;
      const escapedStatus = `"${status.replace(/"/g, '""')}"`;
      const escapedIp = `"${ip.replace(/"/g, '""')}"`;
      const escapedUa = `"${ua}"`;
      const escapedDetails = `"${details.replace(/"/g, '""')}"`;

      csv += `${timestamp},${escapedUserName},${escapedUserEmail},${escapedUserRole},${escapedAction},${escapedStatus},${escapedIp},${escapedUa},${escapedDetails}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="audit-logs.csv"');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAuditLogs,
  getSingleAuditLog,
  exportAuditLogs,
};