const BloodBank = require("../models/BloodBank");

// Create blood bank profile
const createBloodBankProfile = async (req, res) => {
  try {
    const { bloodBankName, phone, address, location, registrationNumber } =
      req.body;

    if (!bloodBankName) {
      return res.status(400).json({
        message: "Blood bank name is required.",
      });
    }

    const existingBloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (existingBloodBank) {
      return res.status(409).json({
        message: "Blood bank profile already exists.",
      });
    }

    const bloodBank = await BloodBank.create({
      userId: req.user.userId,
      bloodBankName,
      phone,
      address,
      location,
      registrationNumber,
      verificationStatus: "PENDING",
    });

    res.status(201).json({
      message: "Blood bank profile created. Verification is pending.",
      bloodBank,
    });
  } catch (error) {
    console.error("Create blood bank profile error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Blood bank profile already exists.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid blood bank profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating blood bank profile.",
    });
  }
};

// Get logged-in blood bank profile
const getBloodBankProfile = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    }).populate("userId", "name email phone role");

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    res.status(200).json({
      bloodBank,
    });
  } catch (error) {
    console.error("Get blood bank profile error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving blood bank profile.",
    });
  }
};

// Update logged-in blood bank profile
const updateBloodBankProfile = async (req, res) => {
  try {
    const allowedFields = [
      "bloodBankName",
      "phone",
      "address",
      "location",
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

    const existingBloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!existingBloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    // Changes to identity or registration details
    // require Admin to review the blood bank again.
    const verificationFields = [
      "bloodBankName",
      "address",
      "registrationNumber",
    ];

    const requiresReview = verificationFields.some(
      (field) =>
        updates[field] !== undefined &&
        updates[field] !== existingBloodBank[field],
    );

    if (requiresReview) {
      updates.verificationStatus = "PENDING";
      updates.verificationRemarks = "";
      updates.verifiedAt = null;
      updates.verifiedBy = null;
    }

    const bloodBank = await BloodBank.findOneAndUpdate(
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
        ? "Blood bank profile updated. Verification is pending Admin review."
        : "Blood bank profile updated successfully.",
      bloodBank,
    });
  } catch (error) {
    console.error("Update blood bank profile error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid blood bank profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating blood bank profile.",
    });
  }
};

module.exports = {
  createBloodBankProfile,
  getBloodBankProfile,
  updateBloodBankProfile,
};
