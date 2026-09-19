const express = require("express");

const {
  createDonorProfile,
} = require("../controllers/donorController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Create donor profile
router.post(
  "/profile",
  protect,
  authorizeRoles("DONOR"),
  createDonorProfile
);

module.exports = router;