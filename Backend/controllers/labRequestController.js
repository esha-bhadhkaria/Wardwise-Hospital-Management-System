const LabRequest = require(
  "../models/LabRequest"
);
const createAuditLog = require(
  "../utils/createAuditLog"
);
const { emitToAffected, emitNotification } = require("../utils/socket");
// CREATE LAB REQUEST

const createLabRequest = async (
  req,
  res
) => {
  try {
    const request = await LabRequest.create(
      req.body
    );
    await createAuditLog({
      action: "LAB_REQUEST_CREATED",

      performedBy: {
        name: request.patientName,
        role: "patient",
      },

      target: {
        roomNumber: request.roomNumber,
        patientId: request.patientId,
        requestType: request.testType,
      },

      details: `${request.testType} lab request created`,
    });

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse", "lab_technician"],
      event: "labRequestCreated",
      data: request,
    });

    // Route new test work to the lab team through a role-wide notification.
    emitNotification({
      role: "lab_technician",
      title: "New Lab Request",
      description: `Test: ${request.testType} for Patient ${request.patientName}`,
      type: "lab_request",
      link: "/lab-requests",
    });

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

// GET ALL LAB REQUESTS

const getLabRequests = async (
  req,
  res
) => {
  try {
    const queryObject = {};

    // FILTER BY STATUS

    if (req.query.status) {
      queryObject.status = req.query.status;
    }

    // FILTER BY PRIORITY

    if (req.query.priority) {
      queryObject.priority =
        req.query.priority;
    }

    // FILTER BY TEST TYPE

    if (req.query.testType) {
      queryObject.testType =
        req.query.testType;
    }

    // Bedside terminals cannot access lab requests; staff-specific filters are applied below.
    if (req.user.role === "patient_room") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Bedside terminals are not authorized to view lab requests.",
      });
    }

    // SCALABLE SPLIT QUERIES
    if (req.query.assignedTo === "ME") {
      if (req.user.role === "lab_technician") {
        queryObject.$or = [
          { "assignedTo.staffId": req.user.staffId },
          { "assignedLabTechnician.staffId": req.user.staffId }
        ];
      } else {
        queryObject["requestedBy.doctorId"] = req.user.staffId;
      }
    } else if (req.query.assignedTo === "OTHERS") {
      if (req.user.role === "lab_technician") {
        queryObject.$and = [
          { "assignedTo.staffId": { $ne: req.user.staffId } },
          { "assignedLabTechnician.staffId": { $ne: req.user.staffId } }
        ];
      } else {
        queryObject["requestedBy.doctorId"] = { $ne: req.user.staffId };
      }
    }

    // SEARCH BY PATIENT ID, PATIENT NAME, TEST TYPE, AND ROOM NUMBER
    if (req.query.search) {
      queryObject.$or = [
        { patientName: { $regex: req.query.search, $options: "i" } },
        { patientId: { $regex: req.query.search, $options: "i" } },
        { testType: { $regex: req.query.search, $options: "i" } },
        { roomNumber: { $regex: req.query.search, $options: "i" } },
      ];
    }

    let result =
      LabRequest.find(queryObject);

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

    const totalRequests =
      await LabRequest.countDocuments(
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

// GET SINGLE LAB REQUEST

const getSingleLabRequest = async (
  req,
  res
) => {
  try {
    const request =
      await LabRequest.findById(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message:
          "Lab request not found",
      });
    }

    if (req.user.role === "patient_room") {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Bedside terminals are not authorized to view lab requests.",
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

// UPDATE LAB REQUEST

const updateLabRequest = async (
  req,
  res
) => {
  try {
    // Attribute lab-technician updates to the authenticated technician rather than client-supplied identity fields.
    if (req.user && req.user.role === "lab_technician") {
      req.body.assignedLabTechnician = {
        name: req.user.name,
        staffId: req.user.staffId,
      };
      req.body.assignedTo = {
        name: req.user.name,
        staffId: req.user.staffId,
        role: req.user.role,
      };
    }

    const request =
      await LabRequest.findByIdAndUpdate(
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
        message: "Lab request not found",
      });
    }

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse", "lab_technician"],
      event: "labRequestUpdated",
      data: request,
    });

    if (request.requestedBy?.doctorId) {
      emitToAffected({
        staffIds: [request.requestedBy.doctorId],
        event: "myWorkUpdated",
        data: request,
      });
    }
    if (request.assignedTo?.staffId) {
      emitToAffected({
        staffIds: [request.assignedTo.staffId],
        event: "myWorkUpdated",
        data: request,
      });
    }

    // Notify the requesting doctor when the lab result has been marked completed.
    if (request.status === "completed" && request.requestedBy?.doctorId) {
      emitNotification({
        userId: request.requestedBy.doctorId,
        title: "Lab Request Completed",
        description: `Test result for ${request.testType} (Patient ${request.patientName}) is completed`,
        type: "lab_request",
        link: "/lab-requests",
      });
    }

    const action =
      request.status === "completed"
        ? "LAB_REQUEST_COMPLETED"
        : "LAB_REQUEST_UPDATED";

    await createAuditLog({
      action,

      performedBy: req.user,

      target: {
        roomNumber: request.roomNumber,
        patientId: request.patientId,
        requestType: request.testType,
      },

      details:
        action === "LAB_REQUEST_COMPLETED"
          ? `${request.testType} completed`
          : `${request.testType} updated`,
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

// DELETE LAB REQUEST

const deleteLabRequest = async (
  req,
  res
) => {
  try {
    const request =
      await LabRequest.findByIdAndDelete(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message:
          "Lab request not found",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Lab request deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createLabRequest,
  getLabRequests,
  getSingleLabRequest,
  updateLabRequest,
  deleteLabRequest,
};