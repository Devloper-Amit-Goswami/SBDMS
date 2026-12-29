const mongoose = require("mongoose");

const Donor = require("../models/Donor");
const User = require("../models/User");
const Hospital = require("../models/Hospital");
const BloodBank = require("../models/BloodBank");

// ===============================
// HOSPITAL VERIFICATION
// ===============================

const getHospitalsForVerification = async (req, res) => {
  try {
    const hospitals = await Hospital.find()
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: hospitals.length,
      hospitals,
    });
  } catch (error) {
    console.error("Get hospitals error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving hospitals.",
    });
  }
};

const reviewHospitalVerification = async (req, res) => {
  try {
    const { verificationStatus, verificationRemarks } = req.body;
    const hospitalId = req.params.id;

    if (!mongoose.isValidObjectId(hospitalId)) {
      return res.status(400).json({ message: "Invalid hospital ID." });
    }

    if (!["APPROVED", "REJECTED"].includes(verificationStatus)) {
      return res.status(400).json({
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    if (
      verificationStatus === "REJECTED" &&
      !String(verificationRemarks || "").trim()
    ) {
      return res.status(400).json({
        message: "A rejection reason is required.",
      });
    }

    const hospital = await Hospital.findById(hospitalId);

    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found." });
    }

    if (verificationStatus === "APPROVED") {
      if (!hospital.nhfrCode?.trim() || !hospital.registrationNumber?.trim()) {
        return res.status(400).json({
          message:
            "Hospital must provide both NHFR code and registration number before approval.",
        });
      }
    }

    hospital.verificationStatus = verificationStatus;
    hospital.verificationRemarks = String(verificationRemarks || "").trim();
    hospital.verifiedBy = req.user.userId;
    hospital.verifiedAt = verificationStatus === "APPROVED" ? new Date() : null;

    await hospital.save();

    res.status(200).json({
      message: `Hospital ${verificationStatus.toLowerCase()} successfully.`,
      hospital,
    });
  } catch (error) {
    console.error("Review hospital error:", error.message);

    res.status(500).json({
      message: "Server error while reviewing hospital.",
    });
  }
};

// ===============================
// BLOOD BANK VERIFICATION
// ===============================

const getBloodBanksForVerification = async (req, res) => {
  try {
    const bloodBanks = await BloodBank.find()
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: bloodBanks.length,
      bloodBanks,
    });
  } catch (error) {
    console.error("Get blood banks error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving blood banks.",
    });
  }
};

const reviewBloodBankVerification = async (req, res) => {
  try {
    const { verificationStatus, verificationRemarks } = req.body;
    const bloodBankId = req.params.id;

    if (!mongoose.isValidObjectId(bloodBankId)) {
      return res.status(400).json({
        message: "Invalid blood bank ID.",
      });
    }

    if (!["PENDING", "APPROVED", "REJECTED"].includes(verificationStatus)) {
      return res.status(400).json({
        message: "Status must be PENDING, APPROVED or REJECTED.",
      });
    }

    if (
      verificationStatus === "REJECTED" &&
      !String(verificationRemarks || "").trim()
    ) {
      return res.status(400).json({
        message: "A rejection reason is required.",
      });
    }

    const bloodBank = await BloodBank.findById(bloodBankId);

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank not found.",
      });
    }

    if (
      verificationStatus === "APPROVED" &&
      !bloodBank.registrationNumber?.trim()
    ) {
      return res.status(400).json({
        message:
          "Blood bank must provide a registration number before approval.",
      });
    }

    bloodBank.verificationStatus = verificationStatus;
    bloodBank.verificationRemarks = String(verificationRemarks || "").trim();
    bloodBank.verifiedBy = req.user.userId;
    bloodBank.verifiedAt =
      verificationStatus === "APPROVED" ? new Date() : null;

    await bloodBank.save();

    res.status(200).json({
      message: `Blood bank ${verificationStatus.toLowerCase()} successfully.`,
      bloodBank,
    });
  } catch (error) {
    console.error("Review blood bank error:", error.message);

    res.status(500).json({
      message: "Server error while reviewing blood bank.",
    });
  }
};

// ===============================
// DONOR MANAGEMENT
// ===============================

const getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find()
      .populate({
        path: "userId",
        select: "name email phone role isActive",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: donors.length,
      donors,
    });
  } catch (error) {
    console.error("Get donors error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving donors.",
    });
  }
};

const updateDonorAccountStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const donorId = req.params.id;

    if (!mongoose.isValidObjectId(donorId)) {
      return res.status(400).json({
        message: "Invalid donor ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        message: "Donor not found.",
      });
    }

    const user = await User.findById(donor.userId);

    if (!user || user.role !== "DONOR") {
      return res.status(404).json({
        message: "Donor user account not found.",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      message: `Donor account ${isActive ? "activated" : "deactivated"} successfully.`,
      donor: {
        id: donor._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Update donor status error:", error.message);

    res.status(500).json({
      message: "Server error while updating donor account status.",
    });
  }
};

module.exports = {
  getHospitalsForVerification,
  reviewHospitalVerification,
  getBloodBanksForVerification,
  reviewBloodBankVerification,
  getAllDonors,
  updateDonorAccountStatus,
};
