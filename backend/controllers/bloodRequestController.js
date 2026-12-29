const BloodRequest = require("../models/BloodRequest");
const Hospital = require("../models/Hospital");
const BloodBank = require("../models/BloodBank");
const Notification = require("../models/Notification");

const notifyApprovedBloodBanks = async (bloodRequest) => {
  const approvedBloodBanks = await BloodBank.find({
    verificationStatus: "APPROVED",
  })
    .select("userId")
    .lean();

  if (approvedBloodBanks.length === 0) {
    return;
  }

  const notifications = approvedBloodBanks.map((bank) => ({
    recipientId: bank.userId,
    type: "EMERGENCY_BLOOD_REQUEST",
    title: "New Emergency Blood Request",
    message: `An emergency request has been submitted for ${bloodRequest.quantity} unit(s) of ${bloodRequest.bloodGroup} ${bloodRequest.bloodComponent}. Reason: ${bloodRequest.reason}.`,
    relatedId: bloodRequest._id,
    relatedModel: "BloodRequest",
  }));

  await Notification.insertMany(notifications);
};

// Check whether hospital is approved
const getApprovedHospital = async (userId) => {
  const hospital = await Hospital.findOne({ userId });

  if (!hospital) {
    return {
      hospital: null,
      error: "Hospital profile not found.",
      status: 404,
    };
  }

  if (hospital.verificationStatus !== "APPROVED") {
    return {
      hospital: null,
      error:
        "Your hospital account is not approved yet. Please wait for administrator verification.",
      status: 403,
    };
  }

  return {
    hospital,
    error: null,
    status: 200,
  };
};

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
    if (!bloodGroup || !bloodComponent || !quantity || !requiredDate) {
      return res.status(400).json({
        message:
          "Blood group, blood component, quantity and required date are required.",
      });
    }

    // Validate emergency request
    if (urgencyLevel === "EMERGENCY") {
      if (!reason || !location) {
        return res.status(400).json({
          message: "Emergency requests require a reason and location.",
        });
      }
    }

    // Find hospital profile belonging to logged-in user
    const result = await getApprovedHospital(req.user.userId);

    if (!result.hospital) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const hospital = result.hospital;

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

    if (urgencyLevel === "EMERGENCY") {
      try {
        await notifyApprovedBloodBanks(bloodRequest);
      } catch (notificationError) {
        console.error(
          "Emergency notification error:",
          notificationError.message,
        );
      }
    }

    res.status(201).json({
      message: "Blood request created successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error("Create blood request error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A duplicate blood request was detected.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid blood request data.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating blood request.",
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

    const result = await getApprovedHospital(req.user.userId);

    if (!result.hospital) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const hospital = result.hospital;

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

    // Notify all approved blood banks.
    try {
      await notifyApprovedBloodBanks(bloodRequest);
    } catch (notificationError) {
      console.error("Emergency notification error:", notificationError.message);
    }
    return res.status(201).json({
      message: "Emergency blood request created successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error("Create emergency blood request error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid emergency blood request data.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating emergency blood request.",
    });
  }
};

// Get requests created by logged-in hospital
const getHospitalBloodRequests = async (req, res) => {
  try {
    const result = await getApprovedHospital(req.user.userId);

    if (!result.hospital) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const hospital = result.hospital;

    const requests = await BloodRequest.find({
      hospitalId: hospital._id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      requests,
    });
  } catch (error) {
    console.error("Get blood requests error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving blood requests.",
    });
  }
};

// Get single blood request
const getBloodRequestById = async (req, res) => {
  try {
    const result = await getApprovedHospital(req.user.userId);

    if (!result.hospital) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const hospital = result.hospital;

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
    console.error("Get blood request error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving blood request.",
    });
  }
};

// Update blood request
// Update a blood request while it is still submitted
const updateBloodRequest = async (req, res) => {
  try {
    const result = await getApprovedHospital(req.user.userId);

    if (!result.hospital) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const hospital = result.hospital;

    // Prevent hospitals from controlling request status
    if (req.body.status !== undefined) {
      return res.status(400).json({
        message:
          "Request status cannot be changed directly. Use the request workflow.",
      });
    }

    // Prevent ownership or blood-bank reassignment
    if (
      req.body.hospitalId !== undefined ||
      req.body.bloodBankId !== undefined
    ) {
      return res.status(400).json({
        message:
          "Hospital and blood-bank assignments cannot be changed directly.",
      });
    }

    // Only these fields may be edited
    const allowedFields = [
      "bloodGroup",
      "bloodComponent",
      "quantity",
      "urgencyLevel",
      "reason",
      "requiredDate",
      "location",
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

    // Validate quantity before sending it to Mongoose
    if (updates.quantity !== undefined) {
      const quantity = Number(updates.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Quantity must be a positive whole number.",
        });
      }

      updates.quantity = quantity;
    }

    // Validate required date
    if (updates.requiredDate !== undefined) {
      const parsedDate = new Date(updates.requiredDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          message: "A valid required date is needed.",
        });
      }

      updates.requiredDate = parsedDate;
    }

    // Find the request belonging to this hospital
    const existingRequest = await BloodRequest.findOne({
      _id: req.params.id,
      hospitalId: hospital._id,
    });

    if (!existingRequest) {
      return res.status(404).json({
        message: "Blood request not found.",
      });
    }

    // Hospitals can edit only SUBMITTED requests
    if (existingRequest.status !== "SUBMITTED") {
      return res.status(409).json({
        message: "Only submitted requests can be edited.",
      });
    }

    // Validate the resulting emergency request,
    // including values already stored in the database
    const resultingUrgency =
      updates.urgencyLevel !== undefined
        ? updates.urgencyLevel
        : existingRequest.urgencyLevel;

    if (resultingUrgency === "EMERGENCY") {
      const resultingReason =
        updates.reason !== undefined ? updates.reason : existingRequest.reason;

      const resultingLocation =
        updates.location !== undefined
          ? updates.location
          : existingRequest.location;

      if (
        !resultingReason ||
        !String(resultingReason).trim() ||
        !resultingLocation ||
        resultingLocation.type !== "Point" ||
        !Array.isArray(resultingLocation.coordinates) ||
        resultingLocation.coordinates.length !== 2
      ) {
        return res.status(400).json({
          message: "Emergency requests require a reason and valid location.",
        });
      }
    }

    // Update only if the request is still SUBMITTED.
    // This also guards against a concurrent workflow change.
    const bloodRequest = await BloodRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        hospitalId: hospital._id,
        status: "SUBMITTED",
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!bloodRequest) {
      return res.status(409).json({
        message: "The request is no longer submitted and cannot be edited.",
      });
    }

    // Notify approved blood banks if request becomes an emergency.
    if (
      existingRequest.urgencyLevel !== "EMERGENCY" &&
      bloodRequest.urgencyLevel === "EMERGENCY"
    ) {
      try {
        await notifyApprovedBloodBanks(bloodRequest);
      } catch (notificationError) {
        console.error(
          "Emergency notification error:",
          notificationError.message,
        );
      }
    }

    return res.status(200).json({
      message: "Blood request updated successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error("Update blood request error:", error.message);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError" ||
      error.name === "StrictModeError"
    ) {
      return res.status(400).json({
        message: "Invalid blood request data.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating blood request.",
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
