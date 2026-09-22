const express = require("express");

const {
  addInventory,
  getInventory,
  updateInventory,
  deleteInventory,
} = require("../controllers/inventoryController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Add blood inventory
router.post(
  "/",
  protect,
  authorizeRoles("BLOOD_BANK"),
  addInventory
);

// Get blood bank inventory
router.get(
  "/",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getInventory
);

// Update blood inventory
router.put(
  "/:id",
  protect,
  authorizeRoles("BLOOD_BANK"),
  updateInventory
);

// Delete blood inventory
router.delete(
  "/:id",
  protect,
  authorizeRoles("BLOOD_BANK"),
  deleteInventory
);

module.exports = router;