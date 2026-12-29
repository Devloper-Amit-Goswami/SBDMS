const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");

const isValidLocation = (location) => {
  if (!location || location.type !== "Point") {
    return false;
  }

  const { coordinates } = location;

  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    return false;
  }

  const [longitude, latitude] = coordinates;

  return (
    typeof longitude === "number" &&
    typeof latitude === "number" &&
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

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

    if (location !== undefined && !isValidLocation(location)) {
      return res.status(400).json({
        message: "Invalid GeoJSON location coordinates.",
      });
    }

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

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Donor profile already exists.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid donor profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating donor profile.",
    });
  }
};

// Get logged-in donor profile
const getDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      userId: req.user.userId,
    }).populate("userId", "name email phone role");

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
    ];

    const updates = {};

    if (
      req.body.location !== undefined &&
      !isValidLocation(req.body.location)
    ) {
      return res.status(400).json({
        message: "Invalid GeoJSON location coordinates.",
      });
    }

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
      },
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

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid donor profile data.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating donor profile.",
    });
  }
};

// Find nearby available donors
const getNearbyDonors = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    if (bloodBank.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }
    const longitude = Number(req.query.longitude);
    const latitude = Number(req.query.latitude);

    const maxDistance =
      req.query.maxDistance === undefined
        ? 50000
        : Number(req.query.maxDistance);

    const { bloodGroup } = req.query;

    if (
      req.query.longitude === undefined ||
      req.query.latitude === undefined ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        message: "Valid longitude and latitude are required.",
      });
    }

    if (
      !Number.isFinite(maxDistance) ||
      maxDistance <= 0 ||
      maxDistance > 100000
    ) {
      return res.status(400).json({
        message: "Maximum distance must be between 1 and 100000 meters.",
      });
    }

    const allowedBloodGroups = [
      "A+",
      "A-",
      "B+",
      "B-",
      "AB+",
      "AB-",
      "O+",
      "O-",
    ];

    if (bloodGroup && !allowedBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        message: "Invalid blood group.",
      });
    }

    const filter = {
      availabilityStatus: "AVAILABLE",
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistance,
        },
      },
    };

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup;
    }

    const donors = await Donor.find(filter)
      .select("bloodGroup availabilityStatus")
      .lean();

    res.status(200).json({
      count: donors.length,
      donors,
    });
  } catch (error) {
    console.error("Nearby donors error:", error.message);

    res.status(500).json({
      message: "Server error while searching nearby donors.",
    });
  }
};

module.exports = {
  createDonorProfile,
  getDonorProfile,
  updateDonorProfile,
  getNearbyDonors,
};
