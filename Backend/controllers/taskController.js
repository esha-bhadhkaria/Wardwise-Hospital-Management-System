const Task = require("../models/Task");
const Room = require("../models/Room");
const createAuditLog = require(
    "../utils/createAuditLog"
);
const { emitToAffected, emitNotification } = require("../utils/socket");
// CREATE TASK

const createTask = async (req, res) => {
    try {
        const task = await Task.create(req.body);

        await createAuditLog({
            action: "TASK_CREATED",

            performedBy: task.createdBy,

            target: {
                roomNumber: task.roomNumber,
                taskType: task.taskType,
            },

            details: task.taskTitle,
        });

        emitToAffected({
            roles: ["admin", "supervisor", "doctor", "nurse"],
            rooms: [task.roomNumber],
            event: "taskCreated",
            data: task,
        });

        if (task.assignedTo?.staffId) {
            emitToAffected({
                staffIds: [task.assignedTo.staffId],
                event: "myWorkUpdated",
                data: task,
            });
            emitNotification({
                userId: task.assignedTo.staffId,
                title: "New Task Assigned",
                description: `You have been assigned: ${task.taskTitle}`,
                type: "task",
                link: "/tasks",
            });
        }

        res.status(201).json({
            success: true,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ALL TASKS

const getTasks = async (req, res) => {
    try {
        const queryObject = {};

        // FILTER BY STATUS
        if (req.query.status) {
            if (req.query.status === "active") {
                queryObject.status = { $nin: [/completed/i, /cancelled/i] };
            } else {
                queryObject.status = { $regex: new RegExp(`^${req.query.status.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
            }
        }

        // FILTER BY PRIORITY
        if (req.query.priority) {
            queryObject.priority = req.query.priority;
        }

        // ROLE SECURITY & FILTER ENFORCEMENTS
        if (req.user.role === "patient_room") {
            if (!req.user.assignedRoom) {
                return res.status(403).json({
                    success: false,
                    message: "Room Terminal has no assigned room.",
                });
            }
            queryObject.roomNumber = req.user.assignedRoom;
        } else if (req.user.role === "cleaner") {
            queryObject["assignedTo.role"] = "cleaner";
        } else if (req.user.role === "cook") {
            queryObject["assignedTo.role"] = "cook";
        } else if (req.user.role === "lab_technician") {
            queryObject["assignedTo.role"] = "lab_technician";
        } else if (req.user.role === "electrician") {
            queryObject["assignedTo.role"] = "electrician";
        } else if (req.user.role === "doctor") {
            queryObject["$or"] = [{ "assignedTo.role": "doctor" }, { "assignedBy.role": "doctor" }];
        } else if (req.user.role === "nurse") {
            queryObject["$or"] = [{ "assignedTo.role": "nurse" }, { "assignedBy.role": "nurse" }];
        }

        // QUERY BY SPECIFIC ROLE PARAMETER
        if (req.query.role && req.user.role === "admin") {
            queryObject["$or"] = [{ "assignedTo.role": req.query.role }, { "assignedBy.role": req.query.role }];
        }

        // SCALABLE SPLIT QUERIES
        if (req.query.assignedTo === "ME") {
            queryObject["assignedTo.staffId"] = req.user.staffId;
        } else if (req.query.assignedTo === "OTHERS") {
            queryObject["assignedTo.staffId"] = { $ne: req.user.staffId };
        } else if (req.query.staffId) {
            queryObject["assignedTo.staffId"] = req.query.staffId;
        }

        // SEARCH BY TASK TITLE
        if (req.query.search) {
            queryObject.taskTitle = {
                $regex: req.query.search,
                $options: "i",
            };
        }

        let result = Task.find(queryObject);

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

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;

        const skip = (page - 1) * limit;

        result = result.skip(skip).limit(limit);

        const totalTasks = await Task.countDocuments(
            queryObject
        );

        const tasks = await result;

        const rooms = await Room.find({});
        const roomMap = {};
        rooms.forEach(r => {
            if (r.roomNumber) {
                roomMap[r.roomNumber.toLowerCase()] = r.ward;
            }
        });

        const populatedTasks = tasks.map(t => {
            const tObj = t.toObject();
            if (!tObj.ward && tObj.roomNumber) {
                tObj.ward = roomMap[tObj.roomNumber.toLowerCase()] || "";
            }
            return tObj;
        });

        res.status(200).json({
            success: true,
            count: populatedTasks.length,
            totalTasks,
            currentPage: page,
            totalPages: Math.ceil(
                totalTasks / limit
            ),
            limit,
            data: populatedTasks,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET SINGLE TASK

const getSingleTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        if (req.user.role === "patient_room" && task.roomNumber !== req.user.assignedRoom) {
            return res.status(403).json({
                success: false,
                message: "Access Denied: Task is not associated with your assigned room.",
            });
        }

        if (req.user.role === "cleaner" && task.assignedTo?.role !== "cleaner") {
            return res.status(403).json({
                success: false,
                message: "Access Denied: Cleaners can only access cleaning tasks.",
            });
        }

        if (req.user.role === "cook" && task.assignedTo?.role !== "cook") {
            return res.status(403).json({
                success: false,
                message: "Access Denied: Cooks can only access food tasks.",
            });
        }

        res.status(200).json({
            success: true,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE TASK

const updateTask = async (req, res) => {
    try {
        const existingTask = await Task.findById(req.params.id);
        if (!existingTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        // Refresh both staff members' work views when assignment or task status changes.
        const oldAssignee = existingTask.assignedTo?.staffId;
        const newAssignee = task.assignedTo?.staffId;
        
        if (oldAssignee !== newAssignee || existingTask.status !== task.status) {
            if (oldAssignee) {
                emitToAffected({ staffIds: [oldAssignee], event: "myWorkUpdated", data: task });
            }
            if (newAssignee) {
                emitToAffected({ staffIds: [newAssignee], event: "myWorkUpdated", data: task });
            }
        }

        // Send a targeted assignment event and notification only when the assignee changes.
        if (newAssignee && oldAssignee !== newAssignee) {
            emitToAffected({ staffIds: [newAssignee], event: "taskAssigned", data: task });
            emitNotification({
                userId: newAssignee,
                title: "New Task Assigned",
                description: `You have been assigned: ${task.taskTitle}`,
                type: "task",
                link: "/tasks",
            });
        }

        emitToAffected({
            roles: ["admin", "supervisor", "doctor", "nurse"],
            rooms: [task.roomNumber],
            event: "taskUpdated",
            data: task,
        });

        const action =
            task.status === "completed"
                ? "TASK_COMPLETED"
                : "TASK_UPDATED";

        await createAuditLog({
            action,

            performedBy: req.user,

            target: {
                taskType: task.taskType,
                roomNumber: task.roomNumber,
            },

            details: `${task.taskTitle} updated`,
        });

        res.status(200).json({
            success: true,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// DELETE TASK

const deleteTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found",
            });
        }

        emitToAffected({
            roles: ["admin", "supervisor", "doctor", "nurse"],
            rooms: [task.roomNumber],
            event: "taskDeleted",
            data: { _id: req.params.id, roomNumber: task.roomNumber },
        });

        if (task.assignedTo?.staffId) {
            emitToAffected({
                staffIds: [task.assignedTo.staffId],
                event: "myWorkUpdated",
                data: { _id: req.params.id },
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    createTask,
    getTasks,
    getSingleTask,
    updateTask,
    deleteTask,
};