const MaintenanceTicket = require("../models/MaintenanceTicket");
const Room = require("../models/Room");
const createAuditLog = require(
  "../utils/createAuditLog"
);
const { emitToAffected, emitNotification } = require("../utils/socket");
// CREATE TICKET

const createTicket = async (req, res) => {
  try {
    // Use the room record to fill in the ward when the request does not provide one.
    if (req.body.roomNumber && !req.body.ward) {
      const room = await Room.findOne({ roomNumber: req.body.roomNumber });
      if (room) {
        req.body.ward = room.ward;
      }
    }

    const ticket = await MaintenanceTicket.create(
      req.body
    );

    await createAuditLog({
      action: "MAINTENANCE_CREATED",

      performedBy: ticket.reportedBy,

      target: {
        roomNumber: ticket.roomNumber,
        ticketId: ticket.ticketId,
      },

      details: ticket.issueType,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "electrician", "cleaner"],
      rooms: [ticket.roomNumber],
      event: "maintenanceTicketCreated",
      data: ticket,
    });

    res.status(201).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TICKETS

const getTickets = async (req, res) => {
  try {
    const queryObject = {};

    if (req.query.status) {
      queryObject.status = req.query.status;
    }

    if (req.query.priority) {
      queryObject.priority =
        req.query.priority;
    }

    // Bedside terminals are excluded from this resource before any ticket query is run.
    if (req.user.role === "patient_room") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Bedside terminals are not authorized to access maintenance tickets.",
      });
    }

    // SCALABLE SPLIT QUERIES
    if (req.query.assignedTo === "ME") {
      queryObject["assignedTo.staffId"] = req.user.staffId;
    } else if (req.query.assignedTo === "OTHERS") {
      queryObject["assignedTo.staffId"] = { $ne: req.user.staffId };
    }

    if (req.query.roomNumber) {
      queryObject.roomNumber =
        req.query.roomNumber;
    }

    if (req.query.search) {
      queryObject.$or = [
        { ticketId: { $regex: req.query.search, $options: "i" } },
        { roomNumber: { $regex: req.query.search, $options: "i" } },
        { issueType: { $regex: req.query.search, $options: "i" } },
      ];
    }

    let result =
      MaintenanceTicket.find(queryObject);

    // SORTING

    if (req.query.sort) {
      const sortList = req.query.sort
        .split(",")
        .join(" ");

      result = result.sort(sortList);
    } else {
      result = result.sort(
        "-timestamps.createdAt"
      );
    }

    // PAGINATION

    const page =
      Number(req.query.page) || 1;

    const limit =
      Number(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit);

    const totalTickets =
      await MaintenanceTicket.countDocuments(
        queryObject
      );

    const tickets = await result;

    res.status(200).json({
      success: true,
      count: tickets.length,
      totalTickets,
      currentPage: page,
      totalPages: Math.ceil(
        totalTickets / limit
      ),
      limit,
      data: tickets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE TICKET

const getSingleTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await MaintenanceTicket.findById(
        req.params.id
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Ticket not found",
      });
    }

    if (req.user.role === "patient_room") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Bedside terminals are not authorized to view maintenance tickets.",
      });
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TICKET

const updateTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await MaintenanceTicket.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message:
          "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ASSIGN TICKET

const assignTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await MaintenanceTicket.findById(
        req.params.id
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    ticket.assignedTo =
      req.body.assignedTo;

    ticket.status = "assigned";

    await ticket.save();

    await createAuditLog({
      action: "MAINTENANCE_ASSIGNED",

      performedBy: {
        staffId: req.user.id,
        role: req.user.role,
      },

      target: {
        roomNumber: ticket.roomNumber,
        ticketId: ticket.ticketId,
      },

      details: `Assigned to ${ticket.assignedTo.name}`,
    });

    res.status(200).json({
      success: true,
      message:
        "Ticket assigned successfully",
      data: ticket,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "electrician", "cleaner"],
      rooms: [ticket.roomNumber],
      event: "maintenanceTicketAssigned",
      data: ticket,
    });

    // Notify the assigned technician separately so their personal work list stays in sync.
    emitToAffected({
      staffIds: [ticket.assignedTo.staffId],
      event: "myWorkUpdated",
      data: ticket,
    });

    emitNotification({
      userId: ticket.assignedTo.staffId,
      title: "New Maintenance Ticket",
      description: `You have been assigned ticket ${ticket.ticketId}: ${ticket.issueType} in room ${ticket.roomNumber}`,
      type: "maintenance",
      link: "/maintenance",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// RESOLVE TICKET

const resolveTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await MaintenanceTicket.findById(
        req.params.id
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    ticket.status = "resolved";

    // Store the resolution time separately from the ticket status for activity tracking.
    ticket.timestamps.resolvedAt =
      new Date();

    await ticket.save();

    await createAuditLog({
      action: "MAINTENANCE_RESOLVED",

      performedBy: {
        staffId: req.user.id,
        role: req.user.role,
      },

      target: {
        roomNumber: ticket.roomNumber,
        ticketId: ticket.ticketId,
      },

      details: "Maintenance ticket resolved",
    });

    res.status(200).json({
      success: true,
      message:
        "Ticket resolved successfully",
      data: ticket,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "electrician", "cleaner"],
      rooms: [ticket.roomNumber],
      event: "maintenanceTicketResolved",
      data: ticket,
    });

    if (ticket.assignedTo?.staffId) {
      emitToAffected({
        staffIds: [ticket.assignedTo.staffId],
        event: "myWorkUpdated",
        data: ticket,
      });
    }

    emitNotification({
      role: "supervisor",
      title: "Maintenance Ticket Resolved",
      description: `Ticket ${ticket.ticketId} in room ${ticket.roomNumber} has been resolved`,
      type: "maintenance",
      link: "/maintenance",
    });

    emitNotification({
      role: "admin",
      title: "Maintenance Ticket Resolved",
      description: `Ticket ${ticket.ticketId} in room ${ticket.roomNumber} has been resolved`,
      type: "maintenance",
      link: "/maintenance",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE TICKET

const deleteTicket = async (req, res) => {
  try {
    const ticket = await MaintenanceTicket.findByIdAndDelete(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    await createAuditLog({
      action: "MAINTENANCE_DELETED",

      performedBy: {
        staffId: req.user.id,
        role: req.user.role,
      },

      target: {
        roomNumber: ticket.roomNumber,
        ticketId: ticket.ticketId,
      },

      details: `Maintenance ticket ${ticket.ticketId} deleted`,
    });

    res.status(200).json({
      success: true,
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["open", "assigned", "in_progress", "resolved", "closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const ticket = await MaintenanceTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (req.user.role === "patient_room") {
      return res.status(403).json({
        success: false,
        message: "Access Denied",
      });
    }

    ticket.status = status;
    if (status === "resolved") {
      ticket.resolvedAt = new Date();
    }
    await ticket.save();

    await createAuditLog({
      action: "MAINTENANCE_STATUS_UPDATED",
      performedBy: {
        staffId: req.user.staffId || req.user.id,
        role: req.user.role,
      },
      target: {
        roomNumber: ticket.roomNumber,
        ticketId: ticket.ticketId,
      },
      details: `Maintenance ticket ${ticket.ticketId} status updated to ${status}`,
    });

    res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      data: ticket,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "electrician", "cleaner"],
      rooms: [ticket.roomNumber],
      event: "maintenanceTicketUpdated",
      data: ticket,
    });

    if (ticket.assignedTo?.staffId) {
      emitToAffected({
        staffIds: [ticket.assignedTo.staffId],
        event: "myWorkUpdated",
        data: ticket,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getSingleTicket,
  updateTicket,
  assignTicket,
  resolveTicket,
  deleteTicket,
  updateTicketStatus,
};