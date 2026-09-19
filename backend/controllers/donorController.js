const Donor = require("../models/Donor");

// Create donor profile
const createDonorProfile = async (req, res) => {
  try {
    const {
      bloodGroup,
      dateOfBirth,
      gender,
      address,
      location,
      availabilityStatus,
    } = req.body;

    // Check required fields
    if (!bloodGroup || !dateOfBirth || !gender) {
      return res.status(400).json({
        message: "Blood group, date of birth and gender are required.",
      });
    }

    // Check whether donor profile already exists
    const existingDonor = await Donor.findOne({
      userId: req.user.userId,
    });

    if (existingDonor) {
      return res.status(409).json({
        message: "Donor profile already exists.",
      });
    }

    // Create donor profile
    const donor = await Donor.create({
      userId: req.user.userId,
      bloodGroup,
      dateOfBirth,
      gender,
      address,
      location,
      availabilityStatus,
    });

    res.status(201).json({
      message: "Donor profile created successfully.",
      donor,
    });
  } catch (error) {
    console.error("Create donor profile error:", error.message);

    res.status(500).json({
      message: "Server error while creating donor profile.",
    });
  }
};

module.exports = {
  createDonorProfile,
};