const express = require("express");

const router = express.Router();

const {
  createTicket,
  getTickets,
  getSingleTicket,
  updateTicket,
  assignTicket,
  resolveTicket,
  deleteTicket,
  updateTicketStatus,
} = require("../controllers/maintenanceTicketController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE TICKET

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse",
    "patient_room"
  ),
  createTicket
);

// GET ALL TICKETS

router.get(
  "/",
  protect,
  getTickets
);

// GET SINGLE TICKET

router.get(
  "/:id",
  protect,
  getSingleTicket
);

// UPDATE TICKET

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  updateTicket
);

// ASSIGN TICKET

router.put(
  "/:id/assign",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  assignTicket
);

// RESOLVE TICKET

router.put(
  "/:id/resolve",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "electrician",
    "cleaner"
  ),
  resolveTicket
);

// UPDATE TICKET STATUS

router.put(
  "/:id/status",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "nurse",
    "doctor",
    "cleaner",
    "cook",
    "lab_technician",
    "electrician"
  ),
  updateTicketStatus
);

module.exports = router;