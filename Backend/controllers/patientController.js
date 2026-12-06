const Patient = require("../models/Patient");
const Room = require("../models/Room");
const { emitToAffected } = require("../utils/socket");

// CREATE PATIENT

const createPatient = async (req, res) => {
  try {
    if (req.body.roomNumber && req.body.admissionStatus === "admitted") {
      const room = await Room.findOne({ roomNumber: req.body.roomNumber });
      if (!room) {
        return res.status(404).json({
          success: false,
          message: `Room ${req.body.roomNumber} not found`,
        });
      }
      if (room.occupancyStatus === "maintenance") {
        return res.status(400).json({
          success: false,
          message: `Room ${req.body.roomNumber} is currently under maintenance`,
        });
      }

      if (!req.body.ward) {
        req.body.ward = room.ward;
      }

      const admittedCount = await Patient.countDocuments({
        roomNumber: req.body.roomNumber,
        admissionStatus: "admitted"
      });
      if (admittedCount >= room.bedCount) {
        return res.status(400).json({
          success: false,
          message: `Room ${req.body.roomNumber} has no available beds`,
        });
      }

      // Select the first bed number not already used by an admitted patient in this room.
      // Automatically allocate bed number
      const admittedPatients = await Patient.find({
        roomNumber: req.body.roomNumber,
        admissionStatus: "admitted"
      });
      const occupiedBeds = admittedPatients.map(p => p.bedNumber).filter(Boolean);
      let assignedBed = "";
      for (let i = 1; i <= room.bedCount; i++) {
        const bedStr = `Bed ${i}`;
        if (!occupiedBeds.includes(bedStr)) {
          assignedBed = bedStr;
          break;
        }
      }
      req.body.bedNumber = assignedBed;
    }

    const patient = await Patient.create(req.body);

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse"],
      rooms: [patient.roomNumber],
      event: "patientCreated",
      data: patient,
    });

    res.status(201).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL PATIENTS

const getPatients = async (req, res) => {
  try {
    const queryObject = {};

    if (req.query.admissionStatus) {
      queryObject.admissionStatus =
        req.query.admissionStatus;
    }

    // A patient-room terminal is restricted to admitted patients in its own assigned room.
    if (req.user.role === "patient_room") {
      if (!req.user.assignedRoom) {
        return res.status(403).json({
          success: false,
          message: "Patient Room Terminal has no assigned room.",
        });
      }
      queryObject.roomNumber = { $regex: new RegExp(`^${req.user.assignedRoom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
      queryObject.admissionStatus = "admitted";
    }

    if (req.query.roomNumber) {
      queryObject.roomNumber = { $regex: new RegExp(`^${req.query.roomNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
    }

    if (req.query.bedNumber) {
      queryObject.bedNumber =
        req.query.bedNumber;
    }

    if (req.query.search) {
      queryObject.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { patientId: { $regex: req.query.search, $options: "i" } },
        { roomNumber: { $regex: req.query.search, $options: "i" } },
      ];
    }

    let result =
      Patient.find(queryObject);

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

    const totalPatients =
      await Patient.countDocuments(
        queryObject
      );

    const patients = await result;

    // Fill in a missing ward from the room record without changing the stored patient document.
    const rooms = await Room.find({});
    const roomMap = {};
    rooms.forEach(r => {
      if (r.roomNumber) {
        roomMap[r.roomNumber.toLowerCase()] = r.ward;
      }
    });

    const populatedPatients = patients.map(p => {
      const pObj = p.toObject();
      if (!pObj.ward && pObj.roomNumber) {
        pObj.ward = roomMap[pObj.roomNumber.toLowerCase()] || "";
      }
      return pObj;
    });

    res.status(200).json({
      success: true,
      count: populatedPatients.length,
      totalPatients,
      currentPage: page,
      totalPages: Math.ceil(
        totalPatients / limit
      ),
      limit,
      data: populatedPatients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PATIENT

const getSinglePatient = async (
  req,
  res
) => {
  try {
    const patient =
      await Patient.findById(
        req.params.id
      );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message:
          "Patient not found",
      });
    }

    if (req.user.role === "patient_room" && patient.roomNumber !== req.user.assignedRoom) {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Patient is not in your assigned room.",
      });
    }

    const pObj = patient.toObject();
    if (!pObj.ward && pObj.roomNumber) {
      const room = await Room.findOne({ roomNumber: { $regex: new RegExp(`^${pObj.roomNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
      if (room) {
        pObj.ward = room.ward;
      }
    }

    res.status(200).json({
      success: true,
      data: pObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PATIENT

const updatePatient = async (
  req,
  res
) => {
  try {
    const existingPatient = await Patient.findById(req.params.id);
    if (!existingPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const roomNumber = req.body.roomNumber ?? existingPatient.roomNumber;
    const admissionStatus = req.body.admissionStatus ?? existingPatient.admissionStatus;

    // Revalidate capacity and allocate a bed only when the patient is moving into an admitted room.
    // If room has changed or status changed to admitted
    if (roomNumber && admissionStatus === "admitted" &&
      (roomNumber !== existingPatient.roomNumber || existingPatient.admissionStatus !== "admitted")) {
      const room = await Room.findOne({ roomNumber });
      if (!room) {
        return res.status(404).json({
          success: false,
          message: `Room ${roomNumber} not found`,
        });
      }
      if (room.occupancyStatus === "maintenance") {
        return res.status(400).json({
          success: false,
          message: `Room ${roomNumber} is currently under maintenance`,
        });
      }

      if (!req.body.ward) {
        req.body.ward = room.ward;
      }

      const admittedCount = await Patient.countDocuments({
        roomNumber,
        admissionStatus: "admitted",
        _id: { $ne: req.params.id }
      });
      if (admittedCount >= room.bedCount) {
        return res.status(400).json({
          success: false,
          message: `Room ${roomNumber} has no available beds`,
        });
      }

      // Automatically allocate bed number
      const admittedPatients = await Patient.find({
        roomNumber,
        admissionStatus: "admitted",
        _id: { $ne: req.params.id }
      });
      const occupiedBeds = admittedPatients.map(p => p.bedNumber).filter(Boolean);
      let assignedBed = "";
      for (let i = 1; i <= room.bedCount; i++) {
        const bedStr = `Bed ${i}`;
        if (!occupiedBeds.includes(bedStr)) {
          assignedBed = bedStr;
          break;
        }
      }
      req.body.bedNumber = assignedBed;
    } else if (admissionStatus === "discharged") {
      req.body.bedNumber = null;
    }

    const patient =
      await Patient.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse"],
      rooms: [patient.roomNumber],
      event: "patientUpdated",
      data: patient,
    });

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DISCHARGE PATIENT

const dischargePatient = async (
  req,
  res
) => {
  try {
    const patient =
      await Patient.findById(
        req.params.id
      );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message:
          "Patient not found",
      });
    }

    patient.admissionStatus =
      "discharged";

    patient.bedNumber = null;

    // Close the latest admission-history entry when it has not already been discharged.
    const latestAdmission =
      patient.admissionHistory[
      patient.admissionHistory.length - 1
      ];

    if (
      latestAdmission &&
      !latestAdmission.dischargedAt
    ) {
      latestAdmission.dischargedAt =
        new Date();
    }

    await patient.save();

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse"],
      rooms: [patient.roomNumber],
      event: "patientUpdated",
      data: patient,
    });

    res.status(200).json({
      success: true,
      message:
        "Patient discharged successfully",
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PATIENT

const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    emitToAffected({
      roles: ["admin", "supervisor", "doctor", "nurse"],
      rooms: [patient.roomNumber],
      event: "patientDeleted",
      data: { _id: req.params.id, roomNumber: patient.roomNumber },
    });

    res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getPatientDetailsByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    const patient = await Patient.findOne({ patientId });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (req.user.role === "patient_room" && patient.roomNumber !== req.user.assignedRoom) {
      return res.status(403).json({
        success: false,
        message: "Access Denied: Patient is not admitted in your assigned room.",
      });
    }

    let ward = "";
    if (patient.roomNumber) {
      const room = await Room.findOne({ roomNumber: patient.roomNumber });
      if (room) {
        ward = room.ward;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        patientId: patient.patientId,
        name: patient.name,
        roomNumber: patient.roomNumber || "",
        ward,
        age: patient.age,
        gender: patient.gender,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createPatient,
  getPatients,
  getSinglePatient,
  updatePatient,
  dischargePatient,
  deletePatient,
  getPatientDetailsByPatientId,
};