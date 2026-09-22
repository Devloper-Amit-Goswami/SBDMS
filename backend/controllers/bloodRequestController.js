const BloodRequest = require("../models/BloodRequest");
const Hospital = require("../models/Hospital");

// Create blood request
const createBloodRequest = async (req, res) => {
  try {
    const {
      bloodGroup,
      bloodComponent,
      quantity,
      urgencyLevel,
      reason,
      requiredDate,
      location,
    } = req.body;

    // Validate required fields
    if (
      !bloodGroup ||
      !bloodComponent ||
      !quantity ||
      !requiredDate
    ) {
      return res.status(400).json({
        message:
          "Blood group, blood component, quantity and required date are required.",
      });
    }

    // Validate emergency request
if (urgencyLevel === "EMERGENCY") {
  if (!reason || !location) {
    return res.status(400).json({
      message:
        "Emergency requests require a reason and location.",
    });
  }
}

    // Find hospital profile belonging to logged-in user
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    // Create request
    const bloodRequest = await BloodRequest.create({
      hospitalId: hospital._id,
      bloodGroup,
      bloodComponent,
      quantity,
      urgencyLevel,
      reason,
      requiredDate,
      location,
    });

    res.status(201).json({
      message: "Blood request created successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error(
      "Create blood request error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while creating blood request.",
    });
  }
};

// Create emergency blood request
const createEmergencyBloodRequest = async (req, res) => {
  try {
    const {
      bloodGroup,
      bloodComponent,
      quantity,
      reason,
      requiredDate,
      location,
    } = req.body;

    if (
      !bloodGroup ||
      !bloodComponent ||
      !quantity ||
      !reason ||
      !requiredDate ||
      !location
    ) {
      return res.status(400).json({
        message:
          "Blood group, blood component, quantity, reason, required date and location are required for emergency requests.",
      });
    }

    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    const bloodRequest = await BloodRequest.create({
      hospitalId: hospital._id,
      bloodGroup,
      bloodComponent,
      quantity,
      urgencyLevel: "EMERGENCY",
      reason,
      requiredDate,
      location,
      status: "SUBMITTED",
    });

    res.status(201).json({
      message:
        "Emergency blood request created successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error(
      "Create emergency blood request error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while creating emergency blood request.",
    });
  }
};

// Get requests created by logged-in hospital
const getHospitalBloodRequests = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    const requests = await BloodRequest.find({
      hospitalId: hospital._id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      requests,
    });
  } catch (error) {
    console.error(
      "Get blood requests error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving blood requests.",
    });
  }
};


// Get single blood request
const getBloodRequestById = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    const bloodRequest = await BloodRequest.findOne({
      _id: req.params.id,
      hospitalId: hospital._id,
    });

    if (!bloodRequest) {
      return res.status(404).json({
        message: "Blood request not found.",
      });
    }

    res.status(200).json({
      bloodRequest,
    });
  } catch (error) {
    console.error(
      "Get blood request error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving blood request.",
    });
  }
};


// Update blood request
const updateBloodRequest = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      userId: req.user.userId,
    });

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    const allowedFields = [
      "bloodGroup",
      "bloodComponent",
      "quantity",
      "urgencyLevel",
      "reason",
      "requiredDate",
      "location",
      "status",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const bloodRequest =
      await BloodRequest.findOneAndUpdate(
        {
          _id: req.params.id,
          hospitalId: hospital._id,
        },
        updates,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!bloodRequest) {
      return res.status(404).json({
        message: "Blood request not found.",
      });
    }

    res.status(200).json({
      message: "Blood request updated successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error(
      "Update blood request error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while updating blood request.",
    });
  }
};


module.exports = {
  createBloodRequest,
  createEmergencyBloodRequest,
  getHospitalBloodRequests,
  getBloodRequestById,
  updateBloodRequest,
};