const mongoose = require("mongoose");

const labRequestSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
    },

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

    requestedBy: {
      doctorId: String,
      name: String,
    },

    testType: {
      type: String,
      enum: [
        "blood_test",
        "urine_test",
        "xray",
        "ct_scan",
        "mri",
        "ecg",
        "covid_test",
        "other"
      ],
      required: true,
    },

    description: {
      type: String,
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
        "sample_collected",
        "in-progress",
        "completed",
        "cancelled"
      ],
      default: "pending",
    },

    assignedLabTechnician: {
      name: String,
      staffId: String,
    },

    assignedTo: {
      name: String,
      staffId: String,
      role: String,
    },

    reportResult: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);
// INDEXES

labRequestSchema.index({
  patientId: 1,
});

labRequestSchema.index({
  status: 1,
});

labRequestSchema.index({
  priority: 1,
});

labRequestSchema.index({
  testType: 1,
});

labRequestSchema.index({
  createdAt: -1,
});
module.exports = mongoose.model(
  "LabRequest",
  labRequestSchema,
  "lab_requests"
);