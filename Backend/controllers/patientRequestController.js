const PatientRequest = require(
  "../models/PatientRequest"
);
const createAuditLog = require(
  "../utils/createAuditLog"
);
const { emitToAffected, emitNotification } = require("../utils/socket");
// CREATE REQUEST

const createRequest = async (req, res) => {
  try {
    const request = await PatientRequest.create(
      req.body
    );
    await createAuditLog({
      action: "PATIENT_REQUEST_CREATED",

      performedBy: {
        name: request.patientName,
        role: "patient",
      },

      target: {
        roomNumber: request.roomNumber,
        requestType: request.requestType,
        patientId: request.patientId,
      },

      details: `${request.requestType} request created`,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "nurse"],
      rooms: [request.roomNumber],
      event: "patientRequestCreated",
      data: request,
    });

    // Emergency requests alert operational roles and the affected room terminal immediately.
    if (request.priority === "emergency") {
      emitNotification({
        role: "nurse",
        title: `EMERGENCY: Room ${request.roomNumber} Call`,
        description: request.description || "Patient requested emergency assistance.",
        type: "emergency",
        link: "/patient-requests",
      });
      emitNotification({
        role: "supervisor",
        title: `EMERGENCY: Room ${request.roomNumber} Call`,
        description: request.description || "Patient requested emergency assistance.",
        type: "emergency",
        link: "/patient-requests",
      });
      emitNotification({
        role: "admin",
        title: `EMERGENCY: Room ${request.roomNumber} Call`,
        description: request.description || "Patient requested emergency assistance.",
        type: "emergency",
        link: "/patient-requests",
      });
      emitNotification({
        room: request.roomNumber,
        title: `EMERGENCY: Room ${request.roomNumber} Call`,
        description: request.description || "Patient requested emergency assistance.",
        type: "emergency",
        link: "/patient-requests",
      });
    }

    res.status(201).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL REQUESTS

const getRequests = async (req, res) => {
  try {
    const queryObject = {};

    // FILTER BY STATUS
    if (req.query.status) {
      if (req.query.status === "active") {
        queryObject.status = { $nin: [/completed/i, /cancelled/i, /fulfilled/i, /resolved/i] };
      } else {
        queryObject.status = { $regex: new RegExp(`^${req.query.status.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
      }
    }

    // FILTER BY PRIORITY

    if (req.query.priority) {
      queryObject.priority = req.query.priority;
    }

    // Apply role-specific filters here as well as route-level authorization to limit visible requests.
    if (req.user.role === "patient_room") {
      if (!req.user.assignedRoom) {
        return res.status(403).json({
          success: false,
          message: "Room Terminal has no assigned room.",
        });
      }
      queryObject.roomNumber = req.user.assignedRoom;
    } else if (req.user.role === "cleaner") {
      queryObject.requestType = "cleaning";
    } else if (req.user.role === "cook") {
      queryObject.requestType = "food_water";
    } else {
      // For nurse, doctor, admin etc. allow setting query param
      if (req.query.requestType) {
        queryObject.requestType = req.query.requestType;
      }
    }

    // Separate requests assigned to the current staff member from requests assigned to others.
    if (req.query.assignedTo === "ME") {
      queryObject["assignedTo.staffId"] = req.user.staffId;
    } else if (req.query.assignedTo === "OTHERS") {
      queryObject["assignedTo.staffId"] = { $ne: req.user.staffId };
    }

    // SEARCH BY PATIENT NAME

    if (req.query.search) {
      queryObject.$or = [
        { patientName: { $regex: req.query.search, $options: "i" } },
        { roomNumber: { $regex: req.query.search, $options: "i" } },
      ];
    }

    let result =
      PatientRequest.find(queryObject);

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

    const limit =
      Number(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit);

    const totalRequests =
      await PatientRequest.countDocuments(
        queryObject
      );

    const requests = await result;

    res.status(200).json({
      success: true,
      count: requests.length,
      totalRequests,
      currentPage: page,
      totalPages: Math.ceil(
        totalRequests / limit
      ),
      limit,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE REQUEST

const getSingleRequest = async (
  req,
  res
) => {
  try {
    const request =
      await PatientRequest.findById(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (req.user.role === "patient_room" && request.roomNumber !== req.user.assignedRoom) {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Request is not associated with your assigned room.",
      });
    }

    if (req.user.role === "cleaner" && request.requestType !== "cleaning") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Cleaners can only access cleaning requests.",
      });
    }

    if (req.user.role === "cook" && request.requestType !== "food_water") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Cooks can only access food requests.",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE REQUEST

const updateRequest = async (
  req,
  res
) => {
  try {
    const request =
      await PatientRequest.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    const action =
      request.status === "completed"
        ? "PATIENT_REQUEST_COMPLETED"
        : "PATIENT_REQUEST_UPDATED";

    await createAuditLog({
      action,

      performedBy: req.user,

      target: {
        roomNumber: request.roomNumber,
        requestType: request.requestType,
      },

      details:
        action === "PATIENT_REQUEST_COMPLETED"
          ? `${request.requestType} request completed`
          : `${request.requestType} request updated`,
    });

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE REQUEST

const deleteRequest = async (
  req,
  res
) => {
  try {
    const request =
      await PatientRequest.findByIdAndDelete(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    emitToAffected({
      roles: ["admin", "supervisor", "nurse"],
      rooms: [request.roomNumber],
      event: "patientRequestDeleted",
      data: { _id: req.params.id, roomNumber: request.roomNumber },
    });

    res.status(200).json({
      success: true,
      message:
        "Request deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ASSIGN REQUEST
const assignRequest = async (
  req,
  res
) => {
  try {
    const request =
      await PatientRequest.findById(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    request.assignedTo =
      req.body.assignedTo;

    request.assignedAt =
      new Date();

    request.status = "assigned";

    await request.save();

    await createAuditLog({
      action:
        "PATIENT_REQUEST_ASSIGNED",

      performedBy: req.user,

      target: {
        roomNumber:
          request.roomNumber,
        requestType:
          request.requestType,
      },

      details: `Assigned to ${request.assignedTo.name}`,
    });

    res.status(200).json({
      success: true,
      message:
        "Request assigned successfully",
      data: request,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "nurse"],
      rooms: [request.roomNumber],
      event: "patientRequestAssigned",
      data: request,
    });

    // Refresh the assignee's personal work list and send a direct assignment notification.
    emitToAffected({
      staffIds: [request.assignedTo.staffId],
      event: "myWorkUpdated",
      data: request,
    });

    emitNotification({
      userId: request.assignedTo.staffId,
      title: "Patient Request Assigned",
      description: `You have been assigned request ${request.requestType.replace('_', ' ')} in room ${request.roomNumber}`,
      type: "task",
      link: "/patient-requests",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// COMPLETE REQUEST
const completeRequest = async (
  req,
  res
) => {
  try {
    const request =
      await PatientRequest.findById(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    request.status = "completed";

    request.completedAt =
      new Date();

    await request.save();

    await createAuditLog({
      action:
        "PATIENT_REQUEST_COMPLETED",

      performedBy: req.user,

      target: {
        roomNumber:
          request.roomNumber,
        requestType:
          request.requestType,
      },

      details:
        "Patient request completed",
    });

    res.status(200).json({
      success: true,
      message:
        "Request completed successfully",
      data: request,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "nurse"],
      rooms: [request.roomNumber],
      event: "patientRequestCompleted",
      data: request,
    });

    // The assigned staff member also needs their personal work list refreshed on completion.
    if (request.assignedTo?.staffId) {
      emitToAffected({
        staffIds: [request.assignedTo.staffId],
        event: "myWorkUpdated",
        data: request,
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
  createRequest,
  getRequests,
  getSingleRequest,
  updateRequest,
  deleteRequest,
  assignRequest,
  completeRequest,
};