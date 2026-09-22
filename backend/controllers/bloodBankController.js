const BloodBank = require("../models/BloodBank");

// Create blood bank profile
const createBloodBankProfile = async (req, res) => {
  try {
    const {
      bloodBankName,
      phone,
      address,
      location,
    } = req.body;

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
    });

    res.status(201).json({
      message: "Blood bank profile created successfully.",
      bloodBank,
    });
  } catch (error) {
    console.error(
      "Create blood bank profile error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while creating blood bank profile.",
    });
  }
};

// Get logged-in blood bank profile
const getBloodBankProfile = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    }).populate(
      "userId",
      "name email phone role"
    );

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    res.status(200).json({
      bloodBank,
    });
  } catch (error) {
    console.error(
      "Get blood bank profile error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving blood bank profile.",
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
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const bloodBank =
      await BloodBank.findOneAndUpdate(
        {
          userId: req.user.userId,
        },
        updates,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    res.status(200).json({
      message:
        "Blood bank profile updated successfully.",
      bloodBank,
    });
  } catch (error) {
    console.error(
      "Update blood bank profile error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while updating blood bank profile.",
    });
  }
};

module.exports = {
  createBloodBankProfile,
  getBloodBankProfile,
  updateBloodBankProfile,
};