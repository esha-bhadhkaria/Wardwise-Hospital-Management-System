const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        taskTitle: {
            type: String,
            required: true,
        },

        description: {
            type: String,
            required: true,
        },

        assignedTo: {
            name: String,
            staffId: String,
            role: String,
        },

        assignedBy: {
            name: String,
            staffId: String,
            role: String,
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
                "in-progress",
                "completed",
                "cancelled",
            ],
            default: "pending",
        },

        ward: {
            type: String,
            required: true,
        },

        roomNumber: {
            type: String,
        },

        deadline: {
            type: Date,
        },

        patientName: {
            type: String,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Task", taskSchema);