const Donation = require("../models/Donation");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");

// Create a donation record
const createDonation = async (req, res) => {
  try {
    const {
      donorId,
      requestId,
      bloodGroup,
      bloodComponent,
      quantity,
      donationDate,
      expiryDate,
      notes,
    } = req.body;

    if (
  !donorId ||
  !bloodGroup ||
  !bloodComponent ||
  quantity === undefined ||
  quantity === null ||
  quantity === ""
) {
  return res.status(400).json({
    message:
      "Donor ID, blood group, blood component, quantity, donation date and expiry date are required.",
  });
}

    if (quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than zero.",
      });
    }

    if (new Date(expiryDate) <= new Date(donationDate)) {
      return res.status(400).json({
        message: "Expiry date must be after donation date.",
      });
    }

    // Find blood bank profile of logged-in user
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    // Verify donor exists
    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        message: "Donor not found.",
      });
    }

    const donation = await Donation.create({
      donorId,
      bloodBankId: bloodBank._id,
      requestId: requestId || null,
      bloodGroup,
      bloodComponent,
      quantity,
      donationDate,
      expiryDate,
      status: "RECORDED",
      notes,
    });

    res.status(201).json({
      message: "Donation recorded successfully.",
      donation,
    });
  } catch (error) {
    console.error(
      "Create donation error:",
      error.message
    );

    res.status(500).json({
      message: "Server error while recording donation.",
    });
  }
};


// Get donations recorded by logged-in blood bank
const getBloodBankDonations = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const donations = await Donation.find({
      bloodBankId: bloodBank._id,
    })
      .populate(
        "donorId",
        "userId bloodGroup dateOfBirth gender address"
      )
      .sort({
        donationDate: -1,
      });

    res.status(200).json({
      donations,
    });
  } catch (error) {
    console.error(
      "Get blood bank donations error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving donations.",
    });
  }
};


// Get a specific donation
const getDonationById = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const donation = await Donation.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    }).populate(
      "donorId",
      "userId bloodGroup dateOfBirth gender address"
    );

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found.",
      });
    }

    res.status(200).json({
      donation,
    });
  } catch (error) {
    console.error(
      "Get donation by ID error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving donation.",
    });
  }
};


// Get donation history of a donor
const getDonorDonations = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      userId: req.user.userId,
    });

    if (!donor) {
      return res.status(404).json({
        message: "Donor profile not found.",
      });
    }

    const donations = await Donation.find({
      donorId: donor._id,
    })
      .populate(
        "bloodBankId",
        "bloodBankName phone address"
      )
      .sort({
        donationDate: -1,
      });

    res.status(200).json({
      donations,
    });
  } catch (error) {
    console.error(
      "Get donor donations error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving donor donation history.",
    });
  }
};


// Update donation status/notes
const updateDonation = async (req, res) => {
  try {
    const {
      status,
      notes,
      expiryDate,
    } = req.body;

    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const donation = await Donation.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    });

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found.",
      });
    }

    if (status !== undefined) {
      donation.status = status;
    }

    if (notes !== undefined) {
      donation.notes = notes;
    }

    if (expiryDate !== undefined) {
      if (
        new Date(expiryDate) <=
        new Date(donation.donationDate)
      ) {
        return res.status(400).json({
          message:
            "Expiry date must be after donation date.",
        });
      }

      donation.expiryDate = expiryDate;
    }

    await donation.save();

    res.status(200).json({
      message: "Donation updated successfully.",
      donation,
    });
  } catch (error) {
    console.error(
      "Update donation error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while updating donation.",
    });
  }
};


module.exports = {
  createDonation,
  getBloodBankDonations,
  getDonationById,
  getDonorDonations,
  updateDonation,
};