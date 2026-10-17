const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const InventoryTransaction = require("../models/InventoryTransaction");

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

    // Validate required fields
    if (
      !donorId ||
      !bloodGroup ||
      !bloodComponent ||
      quantity === undefined ||
      quantity === null ||
      quantity === "" ||
      !donationDate ||
      !expiryDate
    ) {
      return res.status(400).json({
        message:
          "Donor ID, blood group, blood component, quantity, donation date and expiry date are required.",
      });
    }

    // Validate quantity
    const quantityNumber = Number(quantity);

    if (
      !Number.isFinite(quantityNumber) ||
      quantityNumber <= 0
    ) {
      return res.status(400).json({
        message: "Quantity must be greater than zero.",
      });
    }

    // Validate dates
    const donationDateValue = new Date(donationDate);
    const expiryDateValue = new Date(expiryDate);

    if (
      Number.isNaN(donationDateValue.getTime()) ||
      Number.isNaN(expiryDateValue.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid donation date or expiry date.",
      });
    }

    if (expiryDateValue <= donationDateValue) {
      return res.status(400).json({
        message:
          "Expiry date must be after donation date.",
      });
    }

    // Validate donor ID format
    if (!mongoose.Types.ObjectId.isValid(donorId)) {
      return res.status(400).json({
        message: "Invalid donor ID.",
      });
    }

    // Find the blood bank belonging to the logged-in user
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    // Verify that the donor exists
    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        message: "Donor not found.",
      });
    }

    // Ensure the donation blood group matches the donor profile
    if (
      donor.bloodGroup &&
      donor.bloodGroup !== bloodGroup
    ) {
      return res.status(400).json({
        message:
          "Donation blood group must match the donor's registered blood group.",
      });
    }

    // Start a MongoDB transaction
    const session = await mongoose.startSession();

    let donation;
    let inventory;
    let transaction;

    try {
      await session.withTransaction(async () => {
        // 1. Create the donation record
        const donationRecords = await Donation.create(
          [
            {
              donorId,
              bloodBankId: bloodBank._id,
              requestId: requestId || null,
              bloodGroup,
              bloodComponent,
              quantity: quantityNumber,
              donationDate: donationDateValue,
              expiryDate: expiryDateValue,
              status: "RECORDED",
              notes,
            },
          ],
          { session }
        );

        donation = donationRecords[0];

        // 2. Create a separate inventory batch
        const inventoryRecords =
          await BloodInventory.create(
            [
              {
                bloodBankId: bloodBank._id,
                bloodGroup,
                bloodComponent,
                quantity: quantityNumber,
                expiryDate: expiryDateValue,
                status: "AVAILABLE",
              },
            ],
            { session }
          );

        inventory = inventoryRecords[0];

        // 3. Record the inventory transaction
        const transactionRecords =
          await InventoryTransaction.create(
            [
              {
                bloodBankId: bloodBank._id,
                inventoryId: inventory._id,
                transactionType: "DONATION_IN",
                quantity: quantityNumber,
                referenceId: donation._id,
                reason:
                  "Inventory batch created from a recorded donation.",
              },
            ],
            { session }
          );

        transaction = transactionRecords[0];
      });
    } finally {
      await session.endSession();
    }

    // Return success only after the transaction commits
    return res.status(201).json({
      message:
        "Donation recorded and inventory updated successfully.",
      donation,
      inventory,
      transaction,
    });
  } catch (error) {
    console.error(
      "Create donation error:",
      error
    );

    return res.status(500).json({
      message:
        "Server error while recording donation and updating inventory.",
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
  const allowedStatuses = [
    "RECORDED",
    "PROCESSED",
    "USED",
    "EXPIRED",
    "CANCELLED",
  ];

  let session;

  try {
    const { status, notes, expiryDate } = req.body;

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid donation status.",
      });
    }

    if (status === "USED") {
      return res.status(400).json({
        message:
          "Donation usage must be recorded through the inventory issue workflow.",
      });
    }

    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID.",
      });
    }

    const existingDonation = await Donation.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    });

    if (!existingDonation) {
      return res.status(404).json({
        message: "Donation not found.",
      });
    }

    if (
      ["CANCELLED", "EXPIRED"].includes(
        existingDonation.status
      ) &&
      (
        status !== undefined &&
        status !== existingDonation.status
      )
    ) {
      return res.status(400).json({
        message:
          "A cancelled or expired donation cannot be reactivated or assigned another status.",
      });
    }

    if (
      existingDonation.status === "CANCELLED" ||
      existingDonation.status === "EXPIRED"
    ) {
      if (expiryDate !== undefined) {
        return res.status(400).json({
          message:
            "The expiry date of a cancelled or expired donation cannot be changed.",
        });
      }
    }

    let newExpiryDate = existingDonation.expiryDate;

    if (expiryDate !== undefined) {
      newExpiryDate = new Date(expiryDate);

      if (
        Number.isNaN(newExpiryDate.getTime()) ||
        newExpiryDate <=
          new Date(existingDonation.donationDate)
      ) {
        return res.status(400).json({
          message:
            "Expiry date must be valid and after the donation date.",
        });
      }
    }

    if (
      status === "EXPIRED" &&
      newExpiryDate > new Date()
    ) {
      return res.status(400).json({
        message:
          "A donation cannot be marked expired before its expiry date.",
      });
    }

    session = await mongoose.startSession();

    let updatedDonation;

    await session.withTransaction(async () => {
      const donation = await Donation.findOne({
        _id: req.params.id,
        bloodBankId: bloodBank._id,
      }).session(session);

      if (!donation) {
        throw new Error("DONATION_NOT_FOUND");
      }

      const donationTransaction =
        await InventoryTransaction.findOne({
          bloodBankId: bloodBank._id,
          referenceId: donation._id,
          transactionType: "DONATION_IN",
        }).session(session);

      if (!donationTransaction) {
        throw new Error("INVENTORY_LINK_NOT_FOUND");
      }

      const inventory = await BloodInventory.findOne({
        _id: donationTransaction.inventoryId,
        bloodBankId: bloodBank._id,
      }).session(session);

      if (!inventory) {
        throw new Error("INVENTORY_NOT_FOUND");
      }

      if (
        ["CANCELLED", "EXPIRED"].includes(donation.status)
      ) {
        throw new Error("DONATION_FINALIZED");
      }

      if (status === "CANCELLED") {
        if (
          inventory.status === "RESERVED" ||
          inventory.quantity !== donation.quantity ||
          inventory.quantity <= 0
        ) {
          throw new Error("CANCELLATION_NOT_SAFE");
        }

        const cancelledQuantity = inventory.quantity;

        inventory.quantity = 0;
        inventory.status = "CANCELLED";

        await inventory.save({ session });

        await InventoryTransaction.create(
          [
            {
              bloodBankId: bloodBank._id,
              inventoryId: inventory._id,
              transactionType: "ADJUSTMENT",
              quantity: cancelledQuantity,
              referenceId: donation._id,
              reason:
                "Inventory removed from stock because the associated donation was cancelled.",
            },
          ],
          { session }
        );

        donation.status = "CANCELLED";
      } else {
        if (status !== undefined) {
          donation.status = status;
        }

        if (expiryDate !== undefined) {
          donation.expiryDate = newExpiryDate;
          inventory.expiryDate = newExpiryDate;

          if (newExpiryDate <= new Date()) {
            inventory.status = "EXPIRED";
          }

          await inventory.save({ session });
        }

        if (status === "EXPIRED") {
          inventory.status = "EXPIRED";

          await inventory.save({ session });

          await InventoryTransaction.create(
            [
              {
                bloodBankId: bloodBank._id,
                inventoryId: inventory._id,
                transactionType: "EXPIRED",
                quantity: inventory.quantity,
                referenceId: donation._id,
                reason:
                  "Inventory batch marked expired with its associated donation.",
              },
            ],
            { session }
          );
        }

        if (notes !== undefined) {
          donation.notes = notes;
        }
      }

      await donation.save({ session });

      updatedDonation = donation;
    });

    return res.status(200).json({
      message:
        "Donation and associated inventory updated successfully.",
      donation: updatedDonation,
    });
  } catch (error) {
    console.error("Update donation error:", error);

    const errors = {
      DONATION_NOT_FOUND: [
        404,
        "Donation not found.",
      ],
      INVENTORY_LINK_NOT_FOUND: [
        409,
        "The donation's inventory transaction link was not found.",
      ],
      INVENTORY_NOT_FOUND: [
        409,
        "The associated inventory batch was not found.",
      ],
      DONATION_FINALIZED: [
        400,
        "A cancelled or expired donation cannot be modified.",
      ],
      CANCELLATION_NOT_SAFE: [
        409,
        "Cancellation is blocked because inventory may be reserved, consumed, or otherwise changed.",
      ],
    };

    const knownError = errors[error.message];

    if (knownError) {
      return res.status(knownError[0]).json({
        message: knownError[1],
      });
    }

    return res.status(500).json({
      message:
        "Server error while updating donation and inventory.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  createDonation,
  getBloodBankDonations,
  getDonationById,
  getDonorDonations,
  updateDonation,
};