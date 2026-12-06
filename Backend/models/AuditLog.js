const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
    },

    performedBy: {
      name: String,
      role: String,
      staffId: String,
    },

    target: {
      roomNumber: String,
      taskType: String,
      requestType: String,
      patientId: String,
      inventoryItem: String,
      ticketId: String,
    },

    details: {
      type: String,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: [
        "success",
        "pending",
        "failed",
      ],
      default: "success",
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({
  action: 1,
});

auditLogSchema.index({
  timestamp: -1,
});

auditLogSchema.index({
  status: 1,
});

module.exports = mongoose.model(
  "AuditLog",
  auditLogSchema,
  "audit_logs"
);