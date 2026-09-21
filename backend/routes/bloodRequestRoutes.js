const express = require("express");

const {
  createBloodRequest,
  getHospitalBloodRequests,
  getBloodRequestById,
  updateBloodRequest,
} = require("../controllers/bloodRequestController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Create blood request
router.post(
  "/",
  protect,
  authorizeRoles("HOSPITAL"),
  createBloodRequest
);


// Get all requests of logged-in hospital
router.get(
  "/",
  protect,
  authorizeRoles("HOSPITAL"),
  getHospitalBloodRequests
);


// Get single request
router.get(
  "/:id",
  protect,
  authorizeRoles("HOSPITAL"),
  getBloodRequestById
);


// Update request
router.put(
  "/:id",
  protect,
  authorizeRoles("HOSPITAL"),
  updateBloodRequest
);


module.exports = router;