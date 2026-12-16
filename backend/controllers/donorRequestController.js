
const mongoose = require("mongoose");

const Donor = require("../models/Donor");
const BloodRequest = require("../models/BloodRequest");
const Hospital = require("../models/Hospital");
const DonorResponse = require("../models/DonorResponse");
const Notification = require("../models/Notification");
const User = require("../models/User");

// Calculate distance between two GeoJSON coordinate pairs
const calculateDistance = (coordinates1, coordinates2) => {
  const [longitude1, latitude1] = coordinates1;
  const [longitude2, latitude2] = coordinates2;

  const toRadians = (degrees) =>
    (degrees * Math.PI) / 180;

  const earthRadius = 6371000;

  const latitudeDifference = toRadians(
    latitude2 - latitude1
  );

  const longitudeDifference = toRadians(
    longitude2 - longitude1
  );

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    earthRadius *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    )
  );
};

// Get matching blood requests for logged-in donor
const getMatchingBloodRequests = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      userId: req.user.userId,
    });

    if (!donor) {
      return res.status(404).json({
        message: "Donor profile not found.",
      });
    }

    if (donor.availabilityStatus !== "AVAILABLE") {
      return res.status(403).json({
        message: "Your donor availability is currently disabled.",
      });
    }

    const requests = await BloodRequest.find({
      bloodGroup: donor.bloodGroup,
      status: {
        $in: ["SUBMITTED", "UNDER_REVIEW", "PROCESSING"],
      },
      requiredDate: {
        $gte: new Date(),
      },
    })
      .populate("hospitalId", "hospitalName address location")
      .sort({
        createdAt: -1,
      });

    const donorResponses = await DonorResponse.find({
      donorId: donor._id,
    });

    const responseMap = new Map(
      donorResponses.map((response) => [
        response.bloodRequestId.toString(),
        response.responseStatus,
      ])
    );

    const donorCoordinates =
      donor.location?.coordinates;

    const matchingRequests = requests.map((request) => {
      let distanceInMeters = null;

      const requestCoordinates =
        request.location?.coordinates;

      if (
        Array.isArray(donorCoordinates) &&
        donorCoordinates.length === 2 &&
        Array.isArray(requestCoordinates) &&
        requestCoordinates.length === 2
      ) {
        distanceInMeters = calculateDistance(
          donorCoordinates,
          requestCoordinates
        );
      }

      return {
        ...request.toObject(),
        distanceInMeters,
        donorResponse:
          responseMap.get(request._id.toString()) || null,
      };
    });

    // Emergency requests first, then nearest requests
    matchingRequests.sort((a, b) => {
      const urgencyOrder = {
        EMERGENCY: 3,
        URGENT: 2,
        NORMAL: 1,
      };

      const urgencyDifference =
        urgencyOrder[b.urgencyLevel] -
        urgencyOrder[a.urgencyLevel];

      if (urgencyDifference !== 0) {
        return urgencyDifference;
      }

      if (
        a.distanceInMeters === null &&
        b.distanceInMeters !== null
      ) {
        return 1;
      }

      if (
        b.distanceInMeters === null &&
        a.distanceInMeters !== null
      ) {
        return -1;
      }

      if (
        a.distanceInMeters !== null &&
        b.distanceInMeters !== null
      ) {
        return a.distanceInMeters - b.distanceInMeters;
      }

      return 0;
    });

    return res.status(200).json({
      count: matchingRequests.length,
      requests: matchingRequests,
    });
  } catch (error) {
    console.error(
      "Get matching blood requests error:",
      error.message
    );

    return res.status(500).json({
      message: "Server error while finding matching requests.",
    });
  }
};

// Respond to a matching blood request
const respondToBloodRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { responseStatus } = req.body;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({
        message: "Invalid blood request ID.",
      });
    }

    if (
      !["INTERESTED", "DECLINED"].includes(responseStatus)
    ) {
      return res.status(400).json({
        message: "Response must be INTERESTED or DECLINED.",
      });
    }

    const donor = await Donor.findOne({
      userId: req.user.userId,
    });

    if (!donor) {
      return res.status(404).json({
        message: "Donor profile not found.",
      });
    }

    if (donor.availabilityStatus !== "AVAILABLE") {
      return res.status(403).json({
        message: "Your donor availability is currently disabled.",
      });
    }

    const bloodRequest = await BloodRequest.findOne({
      _id: requestId,
      bloodGroup: donor.bloodGroup,
      status: {
        $in: ["SUBMITTED", "UNDER_REVIEW", "PROCESSING"],
      },
      requiredDate: {
        $gte: new Date(),
      },
    });

    if (!bloodRequest) {
      return res.status(404).json({
        message: "Matching active blood request not found.",
      });
    }

    const hospital = await Hospital.findById(
      bloodRequest.hospitalId
    );

    if (!hospital) {
      return res.status(404).json({
        message: "Hospital profile not found.",
      });
    }

    const existingResponse = await DonorResponse.findOne({
      donorId: donor._id,
      bloodRequestId: bloodRequest._id,
    });

    if (existingResponse) {
      return res.status(409).json({
        message: "You have already responded to this request.",
        response: existingResponse,
      });
    }

    const response = await DonorResponse.create({
      donorId: donor._id,
      bloodRequestId: bloodRequest._id,
      responseStatus,
    });

    const donorUser = await User.findById(
      req.user.userId
    ).select("name");

    await Notification.create({
      recipientId: hospital.userId,
      type: "DONOR_RESPONSE",
      title: "Donor response received",
      message: `${
        donorUser?.name || "A donor"
      } has responded ${responseStatus.toLowerCase()} to your blood request.`,
      relatedId: bloodRequest._id,
      relatedModel: "BloodRequest",
    });

    return res.status(201).json({
      message: "Your response has been recorded successfully.",
      response,
    });
  } catch (error) {
    console.error(
      "Respond to blood request error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already responded to this request.",
      });
    }

    return res.status(500).json({
      message: "Server error while recording donor response.",
    });
  }
};

module.exports = {
  getMatchingBloodRequests,
  respondToBloodRequest,
};
