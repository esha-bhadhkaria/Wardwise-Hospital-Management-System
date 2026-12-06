const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { emitToAffected } = require("../utils/socket");

const getNextStaffId = async (roleName) => {
  const prefixMap = {
    admin: "ADM",
    supervisor: "SUP",
    doctor: "DOC",
    nurse: "NUR",
    cleaner: "CL",
    lab_technician: "LAB",
    electrician: "ELE",
    cook: "CK"
  };
  const prefix = prefixMap[roleName] || "USR";
  
  // Include IDs mentioned in audit history so deleting a user does not make their ID reusable.
  const users = await User.find({ staffId: new RegExp(`^${prefix}\\d+$`) });
  const logs = await AuditLog.find({
    $or: [
      { "target.staffId": new RegExp(`^${prefix}\\d+$`) },
      { "performedBy.staffId": new RegExp(`^${prefix}\\d+$`) }
    ]
  });
  
  // Combine active users and historical references, then find the highest allocated number.
  const ids = new Set([
    ...users.map(u => u.staffId),
    ...logs.map(l => l.target?.staffId).filter(Boolean),
    ...logs.map(l => l.performedBy?.staffId).filter(Boolean)
  ]);
  
  let maxNum = 100;
  ids.forEach(id => {
    const match = id.match(new RegExp(`^${prefix}(\\d+)$`));
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });
  
  return `${prefix}${maxNum + 1}`;
};

// CREATE USER

const createUser = async (req, res) => {
  try {
    const roleName = req.body.role?.name;
    if (roleName) {
      req.body.staffId = await getNextStaffId(roleName);
    }
    const user = await User.create(req.body);
    emitToAffected({ roles: ["admin", "supervisor"], event: "userCreated", data: user });

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getUsers = async (req, res) => {
  try {
    const queryObject = {};

    // FILTER BY ROLE
    if (req.query.role) {
      queryObject["role.name"] = req.query.role;
    }

    // FILTER BY STATUS
    if (req.query.status) {
      queryObject.status = req.query.status;
    }

    // FILTER BY ASSIGNED WARD
    if (req.query.assignedWard) {
      queryObject.assignedWard = req.query.assignedWard;
    }

    // SEARCH by name, email, staffId
    if (req.query.search) {
      queryObject.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { staffId: { $regex: req.query.search, $options: "i" } },
      ];
    }

    // PAGINATION
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalUsers = await User.countDocuments(queryObject);

    const users = await User.find(queryObject)
      .select("-password")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: users.length,
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      limit,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSingleUser = async (req, res) => {
  try {
    const user = await User.findOne({
      staffId: req.params.staffId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { staffId: req.params.staffId },
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({
      staffId: req.params.staffId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const jwt = require("jsonwebtoken"); // Login Controller

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Include role and room context in the token for downstream authorization and room targeting.
    const token = jwt.sign(
      {
        id: user._id,
        name: user.name,
        staffId: user.staffId,
        role: user.role.name,
        assignedRoom: user.assignedRoom || (user.role.name === 'patient_room' ? user.email.split('@')[0].toUpperCase() : null),
      },
      "wardwise_secret",
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    const user = await User.findOne({ staffId: req.params.staffId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  getSingleUser,
  updateUser,
  deleteUser,
  loginUser,
  changePassword,
};
