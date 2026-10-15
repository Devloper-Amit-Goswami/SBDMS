const express = require("express");

const {
  createDonation,
  getBloodBankDonations,
  getDonationById,
  getDonorDonations,
  updateDonation,
} = require("../controllers/donationController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Blood Bank: record a donation
router.post(
  "/",
  protect,
  authorizeRoles("BLOOD_BANK"),
  createDonation
);


// Blood Bank: view its donation records
router.get(
  "/blood-bank",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getBloodBankDonations
);


// Donor: view own donation history
router.get(
  "/my-history",
  protect,
  authorizeRoles("DONOR"),
  getDonorDonations
);


// Blood Bank: view a specific donation
router.get(
  "/:id",
  protect,
  authorizeRoles("BLOOD_BANK"),
  getDonationById
);


// Blood Bank: update a donation
router.put(
  "/:id",
  protect,
  authorizeRoles("BLOOD_BANK"),
  updateDonation
);


module.exports = router;