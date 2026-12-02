const express = require("express");

const {
  createDonorProfile,
  getDonorProfile,
  updateDonorProfile,
  getNearbyDonors,
} = require("../controllers/donorController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Find nearby available donors
router.get(
  "/nearby",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getNearbyDonors
);

// Create donor profile
router.post(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  createDonorProfile
);


// Get donor profile
router.get(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  getDonorProfile
);


// Update donor profile
router.put(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  updateDonorProfile
);


module.exports = router;