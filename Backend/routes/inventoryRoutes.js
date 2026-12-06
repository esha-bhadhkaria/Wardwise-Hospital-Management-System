const express = require("express");

const router = express.Router();

const {
  createInventory,
  getInventory,
  getSingleInventory,
  updateInventory,
  deleteInventory,
  assignInventory,
  returnInventory,
  markInventoryDamaged,
} = require("../controllers/inventoryController"); 

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// CREATE INVENTORY ITEM

router.post(
  "/",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  createInventory
);

// GET ALL INVENTORY ITEMS

router.get(
  "/",
  protect,
  getInventory
);

// GET SINGLE INVENTORY ITEM

router.get(
  "/:id",
  protect,
  getSingleInventory
);

// UPDATE INVENTORY ITEM

router.put(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse",
    "lab_technician"
  ),
  updateInventory
);

// DELETE INVENTORY ITEM

router.delete(
  "/:id",
  protect,
  authorizeRoles(
    "admin",
    "supervisor"
  ),
  deleteInventory
);

// ASSIGN INVENTORY

router.put(
  "/:id/assign",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse"
  ),
  assignInventory
);

// RETURN INVENTORY

router.put(
  "/:id/return",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse"
  ),
  returnInventory
);

// MARK DAMAGED

router.put(
  "/:id/damage",
  protect,
  authorizeRoles(
    "admin",
    "supervisor",
    "doctor",
    "nurse"
  ),
  markInventoryDamaged
);

module.exports = router;