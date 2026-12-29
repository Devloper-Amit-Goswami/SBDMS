const Hospital = require("../models/Hospital");

// Create hospital profile
const createHospitalProfile = async (req, res) => {
  try {
    const {
      hospitalName,
      phone,
      address,
      location,
      nhfrCode,
      registrationNumber,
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
      nhfrCode,
      registrationNumber,
      verificationStatus: "PENDING",
    });

    res.status(201).json({
      message: "Hospital profile created. Verification is pending.",
      hospital,
    });
  } catch (error) {
    console.error("Create hospital profile error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Hospital profile already exists.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid hospital profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating hospital profile.",
    });
  }
};

// Get hospital profile
const getHospitalProfile = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    }).populate("userId", "name email phone role");

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    res.status(200).json({
      hospital,
    });
  } catch (error) {
    console.error("Get hospital profile error:", error.message);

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
      "nhfrCode",
      "registrationNumber",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No permitted fields provided for update.",
      });
    }

    const existingHospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!existingHospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    // Changes to identity or registration details
    // require Admin to review the hospital again.
    const verificationFields = [
      "hospitalName",
      "address",
      "nhfrCode",
      "registrationNumber",
    ];

    const requiresReview = verificationFields.some(
      (field) =>
        updates[field] !== undefined &&
        updates[field] !== existingHospital[field],
    );

    if (requiresReview) {
      updates.verificationStatus = "PENDING";
      updates.verificationRemarks = "";
      updates.verifiedAt = null;
      updates.verifiedBy = null;
    }

    const hospital = await Hospital.findOneAndUpdate(
      {
        userId: req.user.userId,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      message: requiresReview
        ? "Hospital profile updated. Verification is pending Admin review."
        : "Hospital profile updated successfully.",
      hospital,
    });
  } catch (error) {
    console.error("Update hospital profile error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid hospital profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating hospital profile.",
    });
  }
};

module.exports = {
  createHospitalProfile,
  getHospitalProfile,
  updateHospitalProfile,
};
