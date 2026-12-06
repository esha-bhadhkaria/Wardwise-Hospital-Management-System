const mongoose = require("mongoose");

const patientRequestSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: true,
    },

    roomNumber: {
      type: String,
      required: true,
    },

    ward: {
      type: String,
      required: true,
    },

    requestType: {
      type: String,
      enum: [
        "nurse_assistance",
        "emergency",
        "cleaning",
        "food_water",
        "wheelchair",
        "medicine",
        "other"
      ],
      required: true,
    },

    description: {
      type: String,
    },

    requestedBy: {
      type: String,
      enum: [
        "patient",
        "doctor",
        "nurse",
        "family",
        "staff"
      ],
      required: true,
    },

    priority: {
      type: String,
      enum: ["normal", "medium", "emergency"],
      default: "normal",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "assigned",
        "in-progress",
        "completed",
        "cancelled"
      ],
      default: "pending",
    },

    assignedTo: {
      name: String,
      staffId: String,
      role: String,
    },

    assignedAt: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);
// INDEXES

patientRequestSchema.index({
  patientId: 1,
});

patientRequestSchema.index({
  status: 1,
});

patientRequestSchema.index({
  priority: 1,
});

patientRequestSchema.index({
  requestType: 1,
});

patientRequestSchema.index({
  roomNumber: 1,
});

patientRequestSchema.index({
  createdAt: -1,
});

module.exports = mongoose.model(
  "Patient_Request",
  patientRequestSchema
);
