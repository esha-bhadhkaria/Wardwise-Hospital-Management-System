const express = require("express");

const router = express.Router();

const {
  createTask,
  getTasks,
  getSingleTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE TASK
router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor"
  ),
  createTask
);

// GET ALL TASKS
router.get("/", protect, getTasks);

// GET SINGLE TASK
router.get("/:id", protect, getSingleTask);

// UPDATE TASK
router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse"
  ),
  updateTask
);

// DELETE TASK
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteTask
);

module.exports = router;