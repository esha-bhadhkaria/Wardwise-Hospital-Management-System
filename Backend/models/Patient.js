const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    unique: true,
  },

  name: {
    type: String,
    required: true,
  },

  age: Number,

  gender: String,

  bloodGroup: String,

  phone: String,

  emergencyContact: {
    name: String,
    relation: String,
    phone: String,
  },

  medicalInfo: {
    condition: String,

    allergies: [String],

    diabetes: Boolean,

    hypertension: Boolean,
  },

  assignedDoctor: {
    doctorId: String,
    name: String,
  },

  roomNumber: String,

  ward: String,

  // ADD THIS FOR BED MODULE
  bedNumber: String,

  admissionStatus: {
    type: String,
    enum: [
      "admitted",
      "discharged",
      "reserved",
    ],
    default: "admitted",
  },

  admissionHistory: [
    {
      admittedAt: Date,
      dischargedAt: Date,
    },
  ],

  createdAt: Date,
});

// INDEXES

patientSchema.index({
  roomNumber: 1,
});

patientSchema.index({
  bedNumber: 1,
});

patientSchema.index({
  admissionStatus: 1,
});

patientSchema.index({
  name: 1,
});

module.exports = mongoose.model(
  "Patient",
  patientSchema,
  "patients"
);