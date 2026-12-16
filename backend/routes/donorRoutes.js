
const express = require("express");

const {
  createDonorProfile,
  getDonorProfile,
  updateDonorProfile,
  getNearbyDonors,
} = require("../controllers/donorController");

const {
  getMatchingBloodRequests,
  respondToBloodRequest,
} = require("../controllers/donorRequestController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Find nearby available donors (Blood Bank)
router.get(
  "/nearby",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getNearbyDonors
);

// Donor profile routes
router.post(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  createDonorProfile
);

router.get(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  getDonorProfile
);

router.put(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  updateDonorProfile
);

// Get matching blood requests (Donor)
router.get(
  "/matching-requests",
  protect,
  authorizeRoles("DONOR"),
  getMatchingBloodRequests
);

// Respond to a blood request (Donor)
router.post(
  "/requests/:requestId/respond",
  protect,
  authorizeRoles("DONOR"),
  respondToBloodRequest
);

module.exports = router;
