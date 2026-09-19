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

    if (!bloodGroup || !dateOfBirth || !gender) {
      return res.status(400).json({
        message: "Blood group, date of birth and gender are required.",
      });
    }

    const existingDonor = await Donor.findOne({
      userId: req.user.userId,
    });

    if (existingDonor) {
      return res.status(409).json({
        message: "Donor profile already exists.",
      });
    }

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


// Get logged-in donor profile
const getDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      userId: req.user.userId,
    }).populate(
      "userId",
      "name email phone role"
    );

    if (!donor) {
      return res.status(404).json({
        message: "Donor profile not found.",
      });
    }

    res.status(200).json({
      donor,
    });
  } catch (error) {
    console.error("Get donor profile error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving donor profile.",
    });
  }
};


// Update logged-in donor profile
const updateDonorProfile = async (req, res) => {
  try {
    const allowedFields = [
      "bloodGroup",
      "dateOfBirth",
      "gender",
      "address",
      "location",
      "availabilityStatus",
      "lastDonationDate",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const donor = await Donor.findOneAndUpdate(
      {
        userId: req.user.userId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!donor) {
      return res.status(404).json({
        message: "Donor profile not found.",
      });
    }

    res.status(200).json({
      message: "Donor profile updated successfully.",
      donor,
    });
  } catch (error) {
    console.error("Update donor profile error:", error.message);

    res.status(500).json({
      message: "Server error while updating donor profile.",
    });
  }
};


module.exports = {
  createDonorProfile,
  getDonorProfile,
  updateDonorProfile,
};