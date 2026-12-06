const express = require("express");

const router = express.Router();

const {
  createLabRequest,
  getLabRequests,
  getSingleLabRequest,
  updateLabRequest,
  deleteLabRequest,
} = require(
  "../controllers/labRequestController"
);

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE LAB REQUEST

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "doctor"
  ),
  createLabRequest
);

// GET ALL LAB REQUESTS

router.get(
  "/",
  protect,
  getLabRequests
);

// GET SINGLE LAB REQUEST

router.get(
  "/:id",
  protect,
  getSingleLabRequest
);

// UPDATE LAB REQUEST

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "doctor",
    "lab_technician"
  ),
  updateLabRequest
);

// DELETE LAB REQUEST

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteLabRequest
);

module.exports = router;