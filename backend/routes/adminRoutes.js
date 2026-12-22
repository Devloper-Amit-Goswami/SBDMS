const express = require("express");

const {
  getHospitalsForVerification,
  reviewHospitalVerification,
  getBloodBanksForVerification,
  reviewBloodBankVerification,
  getAllDonors,
  updateDonorAccountStatus,
} = require("../controllers/adminController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Admin authentication and authorization
router.use(protect);
router.use(authorizeRoles("ADMIN"));

// Hospital verification
router.get("/hospitals", getHospitalsForVerification);
router.patch("/hospitals/:id/verification", reviewHospitalVerification);

// Blood Bank verification
router.get("/blood-banks", getBloodBanksForVerification);
router.patch("/blood-banks/:id/verification", reviewBloodBankVerification);

// Donor management
router.get("/donors", getAllDonors);
router.patch("/donors/:id/status", updateDonorAccountStatus);

module.exports = router;
