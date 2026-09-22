const express = require("express");

const {
  createBloodBankProfile,
  getBloodBankProfile,
  updateBloodBankProfile,
} = require("../controllers/bloodBankController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Create blood bank profile
router.post(
  "/profile",
  protect,
  authorizeRoles("BLOOD_BANK"),
  createBloodBankProfile
);

// Get blood bank profile
router.get(
  "/profile",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getBloodBankProfile
);

// Update blood bank profile
router.put(
  "/profile",
  protect,
  authorizeRoles("BLOOD_BANK"),
  updateBloodBankProfile
);

module.exports = router;