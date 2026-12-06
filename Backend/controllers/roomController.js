const Room = require("../models/Room");
const Patient = require("../models/Patient");
const User = require("../models/User");
const { emitToAffected } = require("../utils/socket");

// CREATE ROOM

const createRoom = async (req, res) => {
  try {
    const { username, password, ...roomData } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Terminal Username and Password are required.",
      });
    }

    const match = roomData.roomNumber ? roomData.roomNumber.match(/\d+/) : null;
    const numPart = match ? parseInt(match[0], 10) : null;
    if (numPart === null || Math.floor(numPart / 100) !== Number(roomData.floor)) {
      return res.status(400).json({
        success: false,
        message: `Room number ${roomData.roomNumber} is inconsistent with Floor ${roomData.floor}.`,
      });
    }

    const email = username.includes("@") ? username : `${username}@wardwise.com`;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: `A room terminal user with username '${username}' already exists.`,
      });
    }

    // Create the room and its associated patient-room terminal account as part of room setup.
    const room = await Room.create(roomData);

    // Automatically create user for that room
    const terminalStaffId = `ROOM${room.roomNumber.toUpperCase().replace(/\s/g, "")}`;
    await User.create({
      staffId: terminalStaffId,
      name: `Room ${room.roomNumber} Terminal`,
      email,
      password,
      role: {
        name: "patient_room",
        permissions: [],
      },
      assignedRoom: room.roomNumber,
      assignedWard: room.ward,
      status: "active",
    });

    emitToAffected({ roles: ["admin", "supervisor"], event: "roomCreated", data: room });

    res.status(201).json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL ROOMS

const getRooms = async (req, res) => {
  try {
    const queryObject = {};

    if (req.query.ward) {
      queryObject.ward = req.query.ward;
    }

    if (req.query.roomType) {
      queryObject.roomType =
        req.query.roomType;
    }

    if (req.query.floor) {
      queryObject.floor =
        req.query.floor;
    }

    if (req.query.occupancyStatus) {
      queryObject.occupancyStatus =
        req.query.occupancyStatus;
    }

    if (req.query.search) {
      queryObject.roomNumber = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    let result = Room.find(queryObject);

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
      Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit);

    const totalRooms =
      await Room.countDocuments(
        queryObject
      );

    const rooms = await result;

    // AVOID N+1 QUERIES: Fetch all admitted patients at once
    // Build room occupancy from admitted patients so each room response includes current bed usage.
    const patients = await Patient.find({ admissionStatus: "admitted" });
    
    // Group patients by roomNumber
    const patientsByRoom = {};
    patients.forEach(patient => {
      if (patient.roomNumber) {
        if (!patientsByRoom[patient.roomNumber]) {
          patientsByRoom[patient.roomNumber] = [];
        }
        patientsByRoom[patient.roomNumber].push({
          _id: patient._id,
          patientId: patient.patientId,
          name: patient.name,
          bedNumber: patient.bedNumber || "",
          admittedAt: patient.createdAt
        });
      }
    });

    const roomsWithBeds = rooms.map(room => {
      const roomPatients = patientsByRoom[room.roomNumber] || [];
      const totalBeds = room.bedCount || 0;
      const admittedCount = roomPatients.length;
      const availableBeds = Math.max(0, totalBeds - admittedCount);
      
      let status = room.occupancyStatus;
      if (status !== 'maintenance') {
        status = availableBeds === 0 ? 'occupied' : 'available';
      }
      
      return {
        ...room.toObject(),
        availableBeds,
        occupancyStatus: status,
        currentPatients: roomPatients,
        currentPatient: roomPatients[0] || null
      };
    });

    res.status(200).json({
      success: true,
      count: rooms.length,
      totalRooms,
      currentPage: page,
      totalPages: Math.ceil(
        totalRooms / limit
      ),
      limit,
      data: roomsWithBeds,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE ROOM

const getSingleRoom = async (
  req,
  res
) => {
  try {
    const room =
      await Room.findById(
        req.params.id
      );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const admittedPatients = await Patient.find({ roomNumber: room.roomNumber, admissionStatus: 'admitted' });
    const roomPatients = admittedPatients.map(patient => ({
      _id: patient._id,
      patientId: patient.patientId,
      name: patient.name,
      bedNumber: patient.bedNumber || "",
      admittedAt: patient.createdAt
    }));
    const totalBeds = room.bedCount || 0;
    const admittedCount = roomPatients.length;
    const availableBeds = Math.max(0, totalBeds - admittedCount);
    
    let status = room.occupancyStatus;
    if (status !== 'maintenance') {
      status = availableBeds === 0 ? 'occupied' : 'available';
    }

    res.status(200).json({
      success: true,
      data: {
        ...room.toObject(),
        availableBeds,
        occupancyStatus: status,
        currentPatients: roomPatients,
        currentPatient: roomPatients[0] || null
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE ROOM

const updateRoom = async (
  req,
  res
) => {
  try {
    const room =
      await Room.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    emitToAffected({
      roles: ["admin", "supervisor"],
      rooms: [room.roomNumber],
      event: "roomUpdated",
      data: room,
    });

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE ROOM

const deleteRoom = async (
  req,
  res
) => {
  try {
    const room =
      await Room.findByIdAndDelete(
        req.params.id
      );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Delete the corresponding terminal user
    const terminalStaffId = `ROOM${room.roomNumber.toUpperCase().replace(/\s/g, "")}`;
    await User.findOneAndDelete({ staffId: terminalStaffId });

    res.status(200).json({
      success: true,
      message:
        "Room and its terminal user deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createRoom,
  getRooms,
  getSingleRoom,
  updateRoom,
  deleteRoom,
};