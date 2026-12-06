const Inventory = require("../models/Inventory");
const createAuditLog = require(
  "../utils/createAuditLog"
);
const { emitToAffected, emitNotification } = require("../utils/socket");
// HELPER FUNCTION

// Derive the item status from its stock, assignment, and expiry information.
const calculateStatus = (
    quantity,
    assignedQuantity,
    expiryDate
) => {
    if (quantity === 0) {
        return "out_of_stock";
    }

    if (
        expiryDate &&
        new Date(expiryDate) < new Date()
    ) {
        return "out_of_stock";
    }

    if (assignedQuantity >= quantity) {
        return "assigned";
    }

    return "available";
};

// CREATE INVENTORY ITEM

const createInventory = async (req, res) => {
    try {
        const status = calculateStatus(
            req.body.quantity,
            req.body.assignedQuantity || 0,
            req.body.expiryDate
        );

        const item = await Inventory.create({
            ...req.body,
            status,
        });

        res.status(201).json({
            success: true,
            data: item,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ALL INVENTORY ITEMS

const getInventory = async (req, res) => {
    try {
        const queryObject = {};

        // FILTERS

        if (req.query.category) {
            queryObject.category =
                req.query.category;
        }

        if (req.query.status) {
            queryObject.status =
                req.query.status;
        }

        // SEARCH

        if (req.query.search) {
            queryObject.$or = [
                { itemName: { $regex: req.query.search, $options: "i" } },
                { category: { $regex: req.query.search, $options: "i" } },
            ];
        }

        let result =
            Inventory.find(queryObject);

        // SORTING

        if (req.query.sort) {
            const sortList = req.query.sort
                .split(",")
                .join(" ");

            result = result.sort(sortList);
        } else {
            result = result.sort("-createdAt");
        }

        // PAGINATION

        const page =
            Number(req.query.page) || 1;

        const limit =
            Number(req.query.limit) || 5;

        const skip = (page - 1) * limit;

        result = result.skip(skip).limit(limit);

        const totalItems =
            await Inventory.countDocuments(
                queryObject
            );

        const items = await result;

        res.status(200).json({
            success: true,
            count: items.length,
            totalItems,
            currentPage: page,
            totalPages: Math.ceil(
                totalItems / limit
            ),
            limit,
            data: items,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET SINGLE INVENTORY ITEM

const getSingleInventory = async (
    req,
    res
) => {
    try {
        const item =
            await Inventory.findById(
                req.params.id
            );

        if (!item) {
            return res.status(404).json({
                success: false,
                message:
                    "Inventory item not found",
            });
        }

        res.status(200).json({
            success: true,
            data: item,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE INVENTORY ITEM

const updateInventory = async (
    req,
    res
) => {
    try {
        const existingItem =
            await Inventory.findById(
                req.params.id
            );

        if (!existingItem) {
            return res.status(404).json({
                success: false,
                message:
                    "Inventory item not found",
            });
        }

        // Recalculate status using submitted values and existing values for omitted fields.
        const quantity =
            req.body.quantity ??
            existingItem.quantity;

        const assignedQuantity =
            req.body.assignedQuantity ??
            existingItem.assignedQuantity;

        const expiryDate =
            req.body.expiryDate ??
            existingItem.expiryDate;

        const status =
            calculateStatus(
                quantity,
                assignedQuantity,
                expiryDate
            );

        const item =
            await Inventory.findByIdAndUpdate(
                req.params.id,
                {
                    ...req.body,
                    status,
                },
                {
                    returnDocument: "after",
                    runValidators: true,
                }
            );

        res.status(200).json({
            success: true,
            data: item,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// DELETE INVENTORY ITEM

const deleteInventory = async (
    req,
    res
) => {
    try {
        const item =
            await Inventory.findByIdAndDelete(
                req.params.id
            );

        if (!item) {
            return res.status(404).json({
                success: false,
                message:
                    "Inventory item not found",
            });
        }

        res.status(200).json({
            success: true,
            message:
                "Inventory item deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Assign Inventory Item 
const assignInventory = async (req, res) => {
    try {
        const inventory = await Inventory.findById(
            req.params.id
        );

        if (!inventory) {
            return res.status(404).json({
                success: false,
                message: "Inventory item not found",
            });
        }

        const {
            roomNumber,
            patientId,
            patientName,
            quantityAssigned,
            assignedBy,
            remarks,
        } = req.body;

        // Only unassigned stock can be allocated; reject requests that exceed this amount.
        const availableQuantity =
            inventory.quantity -
            inventory.assignedQuantity;

        if (
            quantityAssigned > availableQuantity
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Not enough inventory available",
            });
        }

        inventory.assignedQuantity +=
            quantityAssigned;

        inventory.assignedTo = {
            roomNumber,
            patientId,
            patientName,
        };

        // Keep an assignment record so later returns can be associated with an allocation.
        inventory.assignmentHistory.push({
            roomNumber,
            patientId,
            patientName,
            quantityAssigned,
            assignedBy,
            remarks,
        });

        const remainingQuantity =
            inventory.quantity -
            inventory.assignedQuantity;

        if (inventory.quantity === 0) {
            inventory.status = "out_of_stock";
        } else if (
            remainingQuantity === 0
        ) {
            inventory.status = "assigned";
        } else {
            inventory.status = "available";
        }

        await inventory.save();
        await createAuditLog({
            action: "INVENTORY_ASSIGNED",

            performedBy: assignedBy,

            target: {
                roomNumber,
                patientId,
                inventoryItem: inventory.itemName,
            },

            details: `${quantityAssigned} ${inventory.unit} assigned to ${roomNumber}`,
        });

        // Emit socket event
        emitToAffected({
            roles: ["admin", "supervisor", "nurse", "doctor", "lab_technician"],
            rooms: [roomNumber],
            event: "inventoryAssigned",
            data: inventory,
        });

        // Calculate usable stock after excluding assigned, damaged, and expired units.
        // Recalculate usable stock after damaged or expired quantities have been updated.
        // Check for low stock
        const remainingStock = inventory.quantity - inventory.assignedQuantity - (inventory.damagedQuantity || 0) - (inventory.expiredQuantity || 0);
        if (remainingStock <= inventory.minimumStock) {
            const notifPayload = {
                title: `Low Stock Alert: ${inventory.itemName}`,
                description: `${inventory.itemName} is below minimum threshold (${remainingStock} ${inventory.unit} left).`,
                type: "low_stock",
                link: "/inventory"
            };
            emitNotification({ role: "nurse", ...notifPayload });
            emitNotification({ role: "doctor", ...notifPayload });
            emitNotification({ role: "supervisor", ...notifPayload });
            emitNotification({ role: "admin", ...notifPayload });
        }

        res.status(200).json({
            success: true,
            message:
                "Inventory assigned successfully",
            data: inventory,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Return Inventory Item
const returnInventory = async (
    req,
    res
) => {
    try {
        const inventory = await Inventory.findById(
            req.params.id
        );

        if (!inventory) {
            return res.status(404).json({
                success: false,
                message: "Inventory item not found",
            });
        }

        const { quantityReturned } =
            req.body;

        if (
            quantityReturned >
            inventory.assignedQuantity
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Return quantity exceeds assigned quantity",
            });
        }

        inventory.assignedQuantity -=
            quantityReturned;

        // Update the most recent assignment entry with the returned quantity and timestamp.
        const latestAssignment =
            inventory.assignmentHistory[
            inventory.assignmentHistory.length - 1
            ];

        if (latestAssignment) {
            latestAssignment.quantityReturned =
                quantityReturned;

            latestAssignment.returnedAt =
                new Date();
        }

        const remainingQuantity =
            inventory.quantity -
            inventory.assignedQuantity;

        if (inventory.quantity === 0) {
            inventory.status = "out_of_stock";
        } else if (
            remainingQuantity === 0
        ) {
            inventory.status = "assigned";
        } else {
            inventory.status = "available";
        }

        if (
            inventory.assignedQuantity === 0
        ) {
            inventory.assignedTo = {};
        }

        await inventory.save();
        await createAuditLog({
            action: "INVENTORY_RETURNED",

            performedBy: req.user,

            target: {
                inventoryItem: inventory.itemName,
            },

            details: `${quantityReturned} ${inventory.unit} returned`,
        });

        // Emit socket event
        emitToAffected({
            roles: ["admin", "supervisor", "nurse", "doctor", "lab_technician"],
            event: "inventoryReturned",
            data: inventory,
        });

        res.status(200).json({
            success: true,
            message:
                "Inventory returned successfully",
            data: inventory,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Mark Damaged Inventory Item

const markInventoryDamaged = async (
    req,
    res
) => {
    try {
        const { quantity } = req.body;
        const inventory = await Inventory.findById(req.params.id);

        if (!inventory) {
            return res.status(404).json({
                success: false,
                message: "Inventory item not found",
            });
        }

        const qtyToMark = Number(quantity);
        if (isNaN(qtyToMark) || qtyToMark <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a valid positive number",
            });
        }

        // Damaged and expired units are not available for assignment or further damage marking.
        const totalDamagedExpired = (inventory.damagedQuantity || 0) + (inventory.expiredQuantity || 0);
        const availableQty = inventory.quantity - inventory.assignedQuantity - totalDamagedExpired;

        if (qtyToMark > availableQty) {
            return res.status(400).json({
                success: false,
                message: `Cannot mark ${qtyToMark} ${inventory.unit} as damaged/expired. Only ${availableQty} ${inventory.unit} available.`,
            });
        }

        // Food items are recorded as expired; other inventory categories are recorded as damaged.
        const isFood = inventory.category === 'food';
        const actionType = isFood ? 'expired' : 'damaged';

        if (isFood) {
            inventory.expiredQuantity = (inventory.expiredQuantity || 0) + qtyToMark;
        } else {
            inventory.damagedQuantity = (inventory.damagedQuantity || 0) + qtyToMark;
        }

        const nextTotalDamagedExpired = (inventory.damagedQuantity || 0) + (inventory.expiredQuantity || 0);
        const nextAvailableQty = inventory.quantity - inventory.assignedQuantity - nextTotalDamagedExpired;

        if (inventory.quantity === 0 || nextAvailableQty === 0) {
            if (inventory.assignedQuantity > 0) {
                inventory.status = "assigned";
            } else if (nextTotalDamagedExpired === inventory.quantity) {
                inventory.status = "damaged";
            } else {
                inventory.status = "out_of_stock";
            }
        } else {
            inventory.status = "available";
        }

        await inventory.save();
        await createAuditLog({
            action: isFood ? "INVENTORY_EXPIRED" : "INVENTORY_DAMAGED",

            performedBy: req.user,

            target: {
                inventoryItem: inventory.itemName,
            },

            details: `${qtyToMark} ${inventory.unit} of ${inventory.itemName} marked as ${actionType}`,
        });

        // Emit socket event
        emitToAffected({
            roles: ["admin", "supervisor", "nurse", "doctor", "lab_technician"],
            event: "inventoryDamaged",
            data: inventory,
        });

        // Check for low stock
        const remainingStock = inventory.quantity - inventory.assignedQuantity - (inventory.damagedQuantity || 0) - (inventory.expiredQuantity || 0);
        if (remainingStock <= inventory.minimumStock) {
            const notifPayload = {
                title: `Low Stock Alert: ${inventory.itemName}`,
                description: `${inventory.itemName} is below minimum threshold (${remainingStock} ${inventory.unit} left).`,
                type: "low_stock",
                link: "/inventory"
            };
            emitNotification({ role: "nurse", ...notifPayload });
            emitNotification({ role: "doctor", ...notifPayload });
            emitNotification({ role: "supervisor", ...notifPayload });
            emitNotification({ role: "admin", ...notifPayload });
        }

        res.status(200).json({
            success: true,
            message: `Successfully marked ${qtyToMark} ${inventory.unit} as ${actionType}`,
            data: inventory,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createInventory,
    getInventory,
    getSingleInventory,
    updateInventory,
    deleteInventory,

    assignInventory,
    returnInventory,
    markInventoryDamaged,
};