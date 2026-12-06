const AuditLog = require(
  "../models/AuditLog"
);
const { emitToAffected } = require("./socket");

const createAuditLog = async ({
  action,
  performedBy,
  target,
  details,
  status = "success",
}) => {
  try {
    const logData = {
      action,
      performedBy: performedBy ? { ...performedBy } : {},
      target,
      details,
      status,
    };

    // Resolve the actor name when callers provide only the authenticated staff ID.
    if (logData.performedBy.staffId && !logData.performedBy.name) {
      const User = require("../models/User");
      const user = await User.findOne({ staffId: logData.performedBy.staffId });
      if (user) {
        logData.performedBy.name = user.name;
      }
    }

    // Persist the activity before broadcasting it to dashboard clients.
    const log = await AuditLog.create(logData);

    // Notify all active dashboard pages
    emitToAffected({
      event: "activityCreated",
      data: log,
    });
  } catch (error) {
    console.log(
      "Audit Log Error:",
      error.message
    );
  }
};

module.exports = createAuditLog;