const express = require("express");

const router = express.Router();

const {
  createRequest,
  getRequests,
  getSingleRequest,
  updateRequest,
  deleteRequest,
  assignRequest,
  completeRequest
} = require(
  "../controllers/patientRequestController"
);

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE REQUEST

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "doctor",
    "nurse",
    "staff",
    "patient_room"
  ),
  createRequest
);

// GET ALL REQUESTS

router.get("/", protect, getRequests);

// GET SINGLE REQUEST

router.get("/:id", protect, getSingleRequest);

// UPDATE REQUEST

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "doctor",
    "nurse",
    "supervisor"
  ),
  updateRequest
);

// DELETE REQUEST

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteRequest
);
// ASSIGN REQUEST
router.put(
  "/:id/assign",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "nurse"
  ),
  assignRequest
);
// COMPLETE REQUEST
router.put(
  "/:id/complete",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "nurse"
  ),
  completeRequest
);

module.exports = router;