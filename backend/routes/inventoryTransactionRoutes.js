const express = require("express");

const {
  createInventoryTransaction,
  getInventoryTransactions,
  getInventoryTransactionsByInventory,
} = require("../controllers/inventoryTransactionController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Create inventory transaction
router.post(
  "/",
  protect,
  authorizeRoles("BLOOD_BANK"),
  createInventoryTransaction
);

// Get all inventory transactions
router.get(
  "/",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getInventoryTransactions
);

// Get transactions for a specific inventory record
router.get(
  "/inventory/:inventoryId",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getInventoryTransactionsByInventory
);

module.exports = router;