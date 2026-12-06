const express = require("express");

const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createUser,
  getUsers,
  getSingleUser,
  updateUser,
  deleteUser,
  loginUser,
  changePassword,
} = require("../controllers/userController");

// LOGIN ROUTE
router.post("/login", loginUser);

// CREATE USER
router.post("/", createUser);

// PROTECTED GET USERS
router.get("/", protect, getUsers);

// GET SINGLE USER
router.get("/:staffId", getSingleUser);

// UPDATE USER
router.put("/:staffId", updateUser);

// DELETE USER
router.delete(
  "/:staffId",
  protect,
  authorizeRoles("admin"),
  deleteUser
);

// CHANGE PASSWORD
router.put(
  "/:staffId/change-password",
  protect,
  changePassword
);

module.exports = router;