const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
        itemName: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            enum: [
                "medicine",
                "equipment",
                "consumable",
                "oxygen",
                "lab_supply",
                "furniture",
                "food",
                "maintenance"
            ],
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            min: 0,
        },

        assignedQuantity: {
            type: Number,
            default: 0,
            min: 0,
        },

        damagedQuantity: {
            type: Number,
            default: 0,
            min: 0,
        },

        expiredQuantity: {
            type: Number,
            default: 0,
            min: 0,
        },

        unit: {
            type: String,
            required: true,
        },

        minimumStock: {
            type: Number,
            default: 10,
        },

        supplier: {
            type: String,
        },

        expiryDate: {
            type: Date,
        },

        location: {
            type: String,
        },

        status: {
            type: String,
            enum: [
                "available",
                "assigned",
                "out_of_stock",
                "damaged",
            ],
            default: "available",
        },

        assignedTo: {
            roomNumber: String,
            patientId: String,
            patientName: String,
        },

        assignmentHistory: [
            {
                roomNumber: String,

                patientId: String,

                patientName: String,

                quantityAssigned: Number,
                quantityReturned: {
                type: Number,
                default: 0,
                },

                assignedBy: {
                    staffId: String,
                    name: String,
                    role: String,
                },

                assignedAt: {
                    type: Date,
                    default: Date.now,
                },

                returnedAt: Date,

                remarks: String,
            },
        ],


        assignedBy: {
            staffId: String,
            name: String,
            role: String,
        },

        addedBy: {
            staffId: String,
            name: String,
            role: String,
        },

        lastUpdatedBy: {
            staffId: String,
            name: String,
            role: String,
        },
    },
    {
        timestamps: true,
    }
);

// INDEXES

inventorySchema.index({
    itemName: 1,
});

inventorySchema.index({
    category: 1,
});

inventorySchema.index({
    status: 1,
});

inventorySchema.index({
    expiryDate: 1,
});

inventorySchema.index({
    createdAt: -1,
});

inventorySchema.index({
    "assignedTo.roomNumber": 1,
});

inventorySchema.index({
    "assignedTo.patientId": 1,
});

module.exports = mongoose.model(
    "Inventory",
    inventorySchema,
    "inventory"
);