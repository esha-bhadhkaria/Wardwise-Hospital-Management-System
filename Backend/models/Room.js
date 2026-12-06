const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    ward: {
      type: String,
      required: true,
    },

    floor: {
      type: Number,
      required: true,
    },

    roomType: {
      type: String,
      enum: [
        "ICU",
        "General",
        "Private",
        "Semi-Private",
        "Emergency",
      ],
      required: true,
    },

    bedCount: {
      type: Number,
      required: true,
      min: 1,
    },

    occupancyStatus: {
      type: String,
      enum: [
        "available",
        "occupied",
        "maintenance",
      ],
      default: "available",
    },

    currentPatient: {
      patientId: String,
      name: String,
      admittedAt: Date,
    },

    devices: {
      patientTerminal: {
        type: Boolean,
        default: false,
      },

      smartMonitor: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

// INDEXES

roomSchema.index({
  ward: 1,
});

roomSchema.index({
  floor: 1,
});

roomSchema.index({
  roomType: 1,
});

roomSchema.index({
  occupancyStatus: 1,
});

module.exports = mongoose.model(
  "Room",
  roomSchema,
  "rooms"
);
