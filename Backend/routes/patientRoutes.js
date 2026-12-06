const express = require("express");

const router = express.Router();

const {
  createPatient,
  getPatients,
  getSinglePatient,
  updatePatient,
  dischargePatient,
  deletePatient,
  getPatientDetailsByPatientId,
} = require("../controllers/patientController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE PATIENT

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  createPatient
);

// GET PATIENT DETAILS BY PATIENT ID (Auto-lookup)
router.get(
  "/lookup/:patientId",
  protect,
  getPatientDetailsByPatientId
);

// GET ALL PATIENTS

router.get(
  "/",
  protect,
  getPatients
);

// GET SINGLE PATIENT

router.get(
  "/:id",
  protect,
  getSinglePatient
);

// UPDATE PATIENT

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse"
  ),
  updatePatient
);

// DISCHARGE PATIENT

router.put(
  "/:id/discharge",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor"
  ),
  dischargePatient
);

// DELETE PATIENT (Admin only)

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deletePatient
);

module.exports = router;