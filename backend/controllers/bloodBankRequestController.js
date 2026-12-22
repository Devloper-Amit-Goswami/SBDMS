const BloodReservation = require("../models/BloodReservation");
const mongoose = require("mongoose");
const BloodBank = require("../models/BloodBank");
const BloodRequest = require("../models/BloodRequest");

// Check whether blood bank is approved
const getApprovedBloodBank = async (userId) => {
  const bloodBank = await BloodBank.findOne({ userId });

  if (!bloodBank) {
    return {
      bloodBank: null,
      error: "Blood bank profile not found.",
      status: 404,
    };
  }

  if (bloodBank.verificationStatus !== "APPROVED") {
    return {
      bloodBank: null,
      error:
        "Your blood bank account is not approved yet. Please wait for administrator verification.",
      status: 403,
    };
  }

  return {
    bloodBank,
    error: null,
    status: 200,
  };
};

// Get unassigned requests and requests assigned to this blood bank
const getBloodBankRequests = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const requests = await BloodRequest.find({
      $or: [
        {
          bloodBankId: null,
          status: "SUBMITTED",
        },
        {
          bloodBankId: bloodBank._id,
        },
      ],
    })
      .populate("hospitalId")
      .sort({ createdAt: -1 });

    // Get active reservations belonging to this blood bank
    const requestIds = requests.map((request) => request._id);

    const reservations = await BloodReservation.find({
      bloodRequestId: { $in: requestIds },
      bloodBankId: bloodBank._id,
      status: "ACTIVE",
    }).select("_id bloodRequestId status allocations createdAt");

    // Map reservations to their corresponding requests
    const reservationMap = new Map();

    reservations.forEach((reservation) => {
      reservationMap.set(reservation.bloodRequestId.toString(), reservation);
    });

    // Include reservation information in each request
    const requestsWithReservations = requests.map((request) => {
      const requestObject = request.toObject();

      requestObject.reservation =
        reservationMap.get(request._id.toString()) || null;

      return requestObject;
    });

    return res.status(200).json({
      requests: requestsWithReservations,
    });
  } catch (error) {
    console.error("Get blood-bank requests error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving blood-bank requests.",
    });
  }
};

// Atomically claim an unassigned submitted request
const claimBloodRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood request ID.",
      });
    }

    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const bloodRequest = await BloodRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        bloodBankId: null,
        status: "SUBMITTED",
      },
      {
        $set: {
          bloodBankId: bloodBank._id,
          status: "UNDER_REVIEW",
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!bloodRequest) {
      const existingRequest = await BloodRequest.findById(req.params.id);

      if (!existingRequest) {
        return res.status(404).json({
          message: "Blood request not found.",
        });
      }

      return res.status(409).json({
        message: "This request is already claimed or is no longer available.",
      });
    }

    return res.status(200).json({
      message: "Blood request claimed successfully.",
      bloodRequest,
    });
  } catch (error) {
    console.error("Claim blood request error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid blood request data.",
      });
    }

    return res.status(500).json({
      message: "Server error while claiming blood request.",
    });
  }
};

module.exports = {
  getBloodBankRequests,
  claimBloodRequest,
};
