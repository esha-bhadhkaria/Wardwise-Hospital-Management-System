const mongoose = require("mongoose");

const maintenanceTicketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
    },

    roomNumber: {
      type: String,
      required: true,
    },

    ward: {
      type: String,
    },

    issueType: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    priority: {
      type: String,
      enum: [
        "low",
        "medium",
        "high",
        "critical",
      ],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "open",
        "assigned",
        "in_progress",
        "resolved",
        "closed",
      ],
      default: "open",
    },

    reportedBy: {
      name: String,
      role: String,
      staffId: String,
    },

    assignedTo: {
      name: String,
      role: String,
      staffId: String,
    },

    timestamps: {
      createdAt: {
        type: Date,
        default: Date.now,
      },

      startedAt: Date,

      resolvedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

maintenanceTicketSchema.index({
  roomNumber: 1,
});

maintenanceTicketSchema.index({
  status: 1,
});

maintenanceTicketSchema.index({
  priority: 1,
});

module.exports = mongoose.model(
  "MaintenanceTicket",
  maintenanceTicketSchema,
  "maintenance_tickets"
);