const express = require("express");

const {
  getBloodBankRequests,
  claimBloodRequest,
} = require("../controllers/bloodBankRequestController");

const {
  createBloodBankProfile,
  getBloodBankProfile,
  updateBloodBankProfile,
} = require("../controllers/bloodBankController");

const {
  reserveBloodRequest,
  releaseBloodReservation,
  issueBloodReservation,
} = require("../controllers/bloodBankReservationController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Blood-bank request workflow
router.get(
  "/requests",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getBloodBankRequests
);

router.post(
  "/requests/:id/claim",
  protect,
  authorizeRoles("BLOOD_BANK"),
  claimBloodRequest
);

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

router.post(
  "/requests/:id/reserve",
  protect,
  authorizeRoles("BLOOD_BANK"),
  reserveBloodRequest
);

router.post(
  "/reservations/:reservationId/release",
  protect,
  authorizeRoles("BLOOD_BANK"),
  releaseBloodReservation
);

router.post(
  "/reservations/:reservationId/issue",
  protect,
  authorizeRoles("BLOOD_BANK"),
  issueBloodReservation
);

module.exports = router;