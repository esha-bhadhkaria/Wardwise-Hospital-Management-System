const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const userSchema = new mongoose.Schema(
  {
    staffId: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      name: {
        type: String,
        enum: [
          "admin",
          "doctor",
          "nurse",
          "supervisor",
          "cleaner",
          "lab_technician",
          "electrician",
          "cook",
          "patient_room"
        ],
        required: true,
      },

      permissions: [String],
    },

    assignedWard: {
      type: String,
    },

    assignedRoom: {
      type: String,
    },

    status: {
      type: String,
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Hash the password value before the user document is persisted.
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
});

// Compare a login/current-password attempt against the stored password hash.
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);