const express = require("express");

const {
  createHospitalProfile,
  getHospitalProfile,
  updateHospitalProfile,
} = require("../controllers/hospitalController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Create hospital profile
router.post(
  "/profile",
  protect,
  authorizeRoles("HOSPITAL"),
  createHospitalProfile
);


// Get hospital profile
router.get(
  "/profile",
  protect,
  authorizeRoles("HOSPITAL"),
  getHospitalProfile
);


// Update hospital profile
router.put(
  "/profile",
  protect,
  authorizeRoles("HOSPITAL"),
  updateHospitalProfile
);


module.exports = router;