const express = require("express");

const router = express.Router();

const {
  createRoom,
  getRooms,
  getSingleRoom,
  updateRoom,
  deleteRoom,
} = require("../controllers/roomController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE ROOM

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  createRoom
);

// GET ALL ROOMS

router.get(
  "/",
  protect,
  getRooms
);

// GET SINGLE ROOM

router.get(
  "/:id",
  protect,
  getSingleRoom
);

// UPDATE ROOM

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  updateRoom
);

// DELETE ROOM

router.delete(
  "/:id",
  protect,
  authorizeRoles(
    "admin"
  ),
  deleteRoom
);

module.exports = router;