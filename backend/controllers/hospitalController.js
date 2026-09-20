const Hospital = require("../models/Hospital");

// Create hospital profile
const createHospitalProfile = async (req, res) => {
  try {
    const {
      hospitalName,
      phone,
      address,
      location,
    } = req.body;

    if (!hospitalName) {
      return res.status(400).json({
        message: "Hospital name is required.",
      });
    }

    const existingHospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (existingHospital) {
      return res.status(409).json({
        message: "Hospital profile already exists.",
      });
    }

    const hospital = await Hospital.create({
      userId: req.user.userId,
      hospitalName,
      phone,
      address,
      location,
    });

    res.status(201).json({
      message: "Hospital profile created successfully.",
      hospital,
    });
  } catch (error) {
    console.error(
      "Create hospital profile error:",
      error.message
    );

    res.status(500).json({
      message: "Server error while creating hospital profile.",
    });
  }
};


// Get hospital profile
const getHospitalProfile = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    }).populate(
      "userId",
      "name email phone role"
    );

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    res.status(200).json({
      hospital,
    });
  } catch (error) {
    console.error(
      "Get hospital profile error:",
      error.message
    );

    res.status(500).json({
      message: "Server error while retrieving hospital profile.",
    });
  }
};


// Update hospital profile
const updateHospitalProfile = async (req, res) => {
  try {
    const allowedFields = [
      "hospitalName",
      "phone",
      "address",
      "location",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const hospital = await Hospital.findOneAndUpdate(
      {
        userId: req.user.userId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    res.status(200).json({
      message: "Hospital profile updated successfully.",
      hospital,
    });
  } catch (error) {
    console.error(
      "Update hospital profile error:",
      error.message
    );

    res.status(500).json({
      message: "Server error while updating hospital profile.",
    });
  }
};


module.exports = {
  createHospitalProfile,
  getHospitalProfile,
  updateHospitalProfile,
};