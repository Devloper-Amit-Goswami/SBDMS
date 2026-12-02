const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const InventoryTransaction = require("../models/InventoryTransaction");
const Notification = require("../models/Notification");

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

    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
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
        message: "Expiry date must be after donation date.",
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
    if (donor.bloodGroup && donor.bloodGroup !== bloodGroup) {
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
          { session },
        );

        donation = donationRecords[0];

        // Inventory is created only after the donation is accepted.
        // A newly recorded donation must not enter available stock.
        inventory = null;
        transaction = null;

        if (donation.status === "ACCEPTED") {
          const inventoryRecords = await BloodInventory.create(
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
            { session },
          );

          inventory = inventoryRecords[0];

          const transactionRecords = await InventoryTransaction.create(
            [
              {
                bloodBankId: bloodBank._id,
                inventoryId: inventory._id,
                transactionType: "DONATION_IN",
                quantity: quantityNumber,
                referenceId: donation._id,
                reason: "Inventory batch created from an accepted donation.",
              },
            ],
            { session },
          );

          transaction = transactionRecords[0];
        }
      });
    } finally {
      await session.endSession();
    }

    // Return success only after the transaction commits
    return res.status(201).json({
      message:
        "Donation recorded successfully. Inventory will be updated after acceptance.",
      donation,
      inventory,
      transaction,
    });
  } catch (error) {
    console.error("Create donation error:", error);

    return res.status(500).json({
      message: "Server error while recording donation and updating inventory.",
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
      .populate("donorId", "userId bloodGroup dateOfBirth gender address")
      .sort({
        donationDate: -1,
      });

    res.status(200).json({
      donations,
    });
  } catch (error) {
    console.error("Get blood bank donations error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving donations.",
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
    }).populate("donorId", "userId bloodGroup dateOfBirth gender address");

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found.",
      });
    }

    res.status(200).json({
      donation,
    });
  } catch (error) {
    console.error("Get donation by ID error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving donation.",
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
      .populate("bloodBankId", "bloodBankName phone address")
      .sort({
        donationDate: -1,
      });

    res.status(200).json({
      donations,
    });
  } catch (error) {
    console.error("Get donor donations error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving donor donation history.",
    });
  }
};

// Update donation status/notes

const updateDonation = async (req, res) => {
  const allowedStatuses = [
    "RECORDED",
    "ACCEPTED",
    "PROCESSED",
    "USED",
    "EXPIRED",
    "CANCELLED",
  ];

  let session;

  try {
    const { status, notes, expiryDate } = req.body;

    if (status !== undefined && !allowedStatuses.includes(status)) {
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

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID.",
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

      const finalStatuses = ["CANCELLED", "EXPIRED"];

      if (finalStatuses.includes(donation.status)) {
        if (
          (status !== undefined && status !== donation.status) ||
          expiryDate !== undefined
        ) {
          throw new Error("DONATION_FINALIZED");
        }

        if (notes !== undefined) {
          donation.notes = notes;
          await donation.save({ session });
        }

        updatedDonation = donation;
        return;
      }

      let newExpiryDate = donation.expiryDate;

      if (expiryDate !== undefined) {
        newExpiryDate = new Date(expiryDate);

        if (
          Number.isNaN(newExpiryDate.getTime()) ||
          newExpiryDate <= new Date(donation.donationDate)
        ) {
          throw new Error("INVALID_EXPIRY_DATE");
        }
      }

      // Validate donation status transitions.
      if (status !== undefined && status !== donation.status) {
        const allowedTransitions = {
          RECORDED: ["ACCEPTED", "CANCELLED", "EXPIRED"],
          ACCEPTED: ["PROCESSED", "CANCELLED", "EXPIRED"],
          PROCESSED: ["EXPIRED"],
          CANCELLED: [],
          EXPIRED: [],
        };

        const permittedStatuses = allowedTransitions[donation.status] || [];

        if (!permittedStatuses.includes(status)) {
          throw new Error("INVALID_DONATION_STATUS_TRANSITION");
        }
      }

      const existingInventoryTransaction = await InventoryTransaction.findOne({
        bloodBankId: bloodBank._id,
        referenceId: donation._id,
        transactionType: "DONATION_IN",
      }).session(session);

      let inventory = null;

      if (existingInventoryTransaction) {
        inventory = await BloodInventory.findOne({
          _id: existingInventoryTransaction.inventoryId,
          bloodBankId: bloodBank._id,
        }).session(session);

        if (!inventory) {
          throw new Error("INVENTORY_NOT_FOUND");
        }
      }

      // Accept only a recorded donation and add its stock once.
      if (status === "ACCEPTED" && donation.status === "RECORDED") {
        if (newExpiryDate <= new Date()) {
          throw new Error("DONATION_EXPIRED");
        }

        if (existingInventoryTransaction) {
          throw new Error("DONATION_ALREADY_IN_INVENTORY");
        }

        const inventoryRecords = await BloodInventory.create(
          [
            {
              bloodBankId: bloodBank._id,
              bloodGroup: donation.bloodGroup,
              bloodComponent: donation.bloodComponent,
              quantity: donation.quantity,
              expiryDate: newExpiryDate,
              status: "AVAILABLE",
            },
          ],
          { session },
        );

        inventory = inventoryRecords[0];

        await InventoryTransaction.create(
          [
            {
              bloodBankId: bloodBank._id,
              inventoryId: inventory._id,
              transactionType: "DONATION_IN",
              quantity: donation.quantity,
              referenceId: donation._id,
              reason: "Inventory batch created after donation acceptance.",
            },
          ],
          { session },
        );
      }

      // Keep the donation and its inventory expiry date synchronized.
      if (expiryDate !== undefined) {
        if (!inventory) {
          throw new Error("INVENTORY_LINK_NOT_FOUND");
        }

        if (
          inventory.reservedQuantity > 0 ||
          inventory.quantity !== donation.quantity
        ) {
          throw new Error("EXPIRY_UPDATE_NOT_SAFE");
        }

        if (newExpiryDate <= new Date()) {
          throw new Error("DONATION_EXPIRED");
        }

        inventory.expiryDate = newExpiryDate;
        await inventory.save({ session });

        donation.expiryDate = newExpiryDate;
      }

      if (status === "CANCELLED") {
        // A recorded donation has not entered inventory yet.
        // It can be cancelled without an inventory transaction.
        if (donation.status === "RECORDED" && !inventory) {
          // No inventory changes are required.
        } else {
          if (!inventory) {
            throw new Error("INVENTORY_LINK_NOT_FOUND");
          }

          if (
            inventory.reservedQuantity > 0 ||
            inventory.quantity !== donation.quantity ||
            inventory.quantity <= 0 ||
            inventory.status !== "AVAILABLE"
          ) {
            throw new Error("EXPIRY_UPDATE_NOT_SAFE");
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
                reason: "Inventory removed because the donation was cancelled.",
              },
            ],
            { session },
          );
        }
      }

      if (status === "EXPIRED") {
        if (newExpiryDate > new Date()) {
          throw new Error("DONATION_NOT_YET_EXPIRED");
        }

        // A recorded donation has no inventory batch.
        if (donation.status === "RECORDED" && !inventory) {
          // No inventory changes are required.
        } else {
          if (!inventory) {
            throw new Error("INVENTORY_LINK_NOT_FOUND");
          }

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
                reason: "Inventory batch marked expired.",
              },
            ],
            { session },
          );
        }
      }

      const wasRecorded = donation.status === "RECORDED";

      if (status !== undefined) {
        donation.status = status;
      }

      if (notes !== undefined) {
        donation.notes = notes;
      }

      await donation.save({ session });

      // Notify donor after successful donation acceptance.
      if (wasRecorded && status === "ACCEPTED") {
        await Notification.create(
          [
            {
              recipientId: donation.donorId,
              type: "DONATION_ACCEPTED",
              title: "Donation Accepted",
              message:
                "Your blood donation has been accepted and added to blood bank inventory.",
              relatedId: donation._id,
              relatedModel: "Donation",
            },
          ],
          { session },
        );
      }

      updatedDonation = donation;
    });

    return res.status(200).json({
      message: "Donation and associated inventory updated successfully.",
      donation: updatedDonation,
    });
  } catch (error) {
    console.error("Update donation error:", error);

    const errors = {
      DONATION_NOT_FOUND: [404, "Donation not found."],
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
        "A cancelled or expired donation cannot be reactivated or have its expiry date changed.",
      ],
      CANCELLATION_NOT_SAFE: [
        409,
        "Cancellation is blocked because inventory may be reserved, consumed, or otherwise changed.",
      ],
      DONATION_ALREADY_IN_INVENTORY: [
        409,
        "This donation has already been added to inventory.",
      ],
      DONATION_EXPIRED: [
        400,
        "An expired or past-expiry donation cannot be accepted into inventory.",
      ],
      INVALID_DONATION_STATUS_TRANSITION: [
        400,
        "The requested donation status transition is not allowed.",
      ],
      INVALID_EXPIRY_DATE: [
        400,
        "Expiry date must be valid and after the donation date.",
      ],
      EXPIRY_UPDATE_NOT_SAFE: [
        409,
        "Expiry date cannot be changed after inventory stock has been reserved or consumed.",
      ],
      DONATION_NOT_YET_EXPIRED: [
        400,
        "A donation cannot be marked expired before its expiry date.",
      ],
    };

    const knownError = errors[error.message];

    if (knownError) {
      return res.status(knownError[0]).json({
        message: knownError[1],
      });
    }

    return res.status(500).json({
      message: "Server error while updating donation and inventory.",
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
