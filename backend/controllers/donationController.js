const mongoose = require("mongoose");

const Donation = require("../models/Donation");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const InventoryTransaction = require("../models/InventoryTransaction");
const Notification = require("../models/Notification");

// Check whether the logged-in blood bank is approved.
const getApprovedBloodBank = async (userId) => {
  const bloodBank = await BloodBank.findOne({ userId });

  if (!bloodBank) {
    const error = new Error("BLOOD_BANK_NOT_FOUND");
    throw error;
  }

  if (bloodBank.verificationStatus !== "APPROVED") {
    const error = new Error("BLOOD_BANK_NOT_APPROVED");
    throw error;
  }

  return bloodBank;
};

// Create a donation record.
const createDonation = async (req, res) => {
  let session;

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
      quantity === "" ||
      !donationDate ||
      !expiryDate
    ) {
      return res.status(400).json({
        message:
          "Donor ID, blood group, blood component, quantity, donation date and expiry date are required.",
      });
    }

    const quantityNumber = Number(quantity);

    if (!Number.isInteger(quantityNumber) || quantityNumber <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive whole number.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(donorId)) {
      return res.status(400).json({
        message: "Invalid donor ID.",
      });
    }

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
        message: "Expiry date must be after the donation date.",
      });
    }

    if (expiryDateValue <= new Date()) {
      return res.status(400).json({
        message: "An expired donation cannot be recorded into inventory.",
      });
    }

    const bloodBank = await getApprovedBloodBank(req.user.userId);

    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        message: "Donor not found.",
      });
    }

    if (donor.bloodGroup && donor.bloodGroup !== bloodGroup) {
      return res.status(400).json({
        message:
          "Donation blood group must match the donor's registered blood group.",
      });
    }

    session = await mongoose.startSession();

    let donation;

    await session.withTransaction(async () => {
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
    });

    return res.status(201).json({
      message:
        "Donation recorded successfully. Inventory will be updated after acceptance.",
      donation,
      inventory: null,
      transaction: null,
    });
  } catch (error) {
    console.error("Create donation error:", error);

    if (error.message === "BLOOD_BANK_NOT_FOUND") {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    if (error.message === "BLOOD_BANK_NOT_APPROVED") {
      return res.status(403).json({
        message: "Your blood bank must be approved before managing donations.",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid donation data.",
      });
    }

    return res.status(500).json({
      message: "Server error while recording donation.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Get donations recorded by the logged-in blood bank.
const getBloodBankDonations = async (req, res) => {
  try {
    const bloodBank = await getApprovedBloodBank(req.user.userId);

    const donations = await Donation.find({
      bloodBankId: bloodBank._id,
    })
      .populate("donorId", "userId bloodGroup dateOfBirth gender address")
      .sort({ donationDate: -1 });

    return res.status(200).json({ donations });
  } catch (error) {
    console.error("Get blood bank donations error:", error);

    if (error.message === "BLOOD_BANK_NOT_FOUND") {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    if (error.message === "BLOOD_BANK_NOT_APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }

    return res.status(500).json({
      message: "Server error while retrieving donations.",
    });
  }
};

// Get a specific donation.
const getDonationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid donation ID.",
      });
    }

    const bloodBank = await getApprovedBloodBank(req.user.userId);

    const donation = await Donation.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    }).populate("donorId", "userId bloodGroup dateOfBirth gender address");

    if (!donation) {
      return res.status(404).json({
        message: "Donation not found.",
      });
    }

    return res.status(200).json({ donation });
  } catch (error) {
    console.error("Get donation by ID error:", error);

    if (error.message === "BLOOD_BANK_NOT_FOUND") {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    if (error.message === "BLOOD_BANK_NOT_APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }

    return res.status(500).json({
      message: "Server error while retrieving donation.",
    });
  }
};

// Get donation history of a donor.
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
      .sort({ donationDate: -1 });

    return res.status(200).json({ donations });
  } catch (error) {
    console.error("Get donor donations error:", error);

    return res.status(500).json({
      message: "Server error while retrieving donor donation history.",
    });
  }
};

// Update donation status, notes and expiry date.
const updateDonation = async (req, res) => {
  let session;

  try {
    const { status, notes, expiryDate } = req.body;

    const allowedStatuses = [
      "RECORDED",
      "ACCEPTED",
      "PROCESSED",
      "COMPLETED",
      "USED",
      "EXPIRED",
      "CANCELLED",
    ];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid donation status.",
      });
    }

    // Stock usage must be handled through the inventory issue workflow.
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

    const bloodBank = await getApprovedBloodBank(req.user.userId);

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

      const finalStatuses = ["CANCELLED", "EXPIRED", "COMPLETED"];

      // Finalized donations cannot be reactivated.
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

      const previousStatus = donation.status;

      // Validate status transitions.
      const allowedTransitions = {
        RECORDED: ["ACCEPTED", "CANCELLED", "EXPIRED"],
        ACCEPTED: ["PROCESSED", "CANCELLED", "EXPIRED"],
        PROCESSED: ["COMPLETED", "EXPIRED"],
        COMPLETED: [],
        CANCELLED: [],
        EXPIRED: [],
      };

      if (status !== undefined && status !== previousStatus) {
        const permittedStatuses = allowedTransitions[previousStatus] || [];

        if (!permittedStatuses.includes(status)) {
          throw new Error("INVALID_DONATION_STATUS_TRANSITION");
        }
      }

      // A future-dated donation cannot be completed.
      if (
        previousStatus === "PROCESSED" &&
        status === "COMPLETED" &&
        new Date(donation.donationDate) > new Date()
      ) {
        throw new Error("DONATION_DATE_IN_FUTURE");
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

      // Find the original inventory transaction for this donation.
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

      // Accept a recorded donation and create its inventory batch once.
      if (status === "ACCEPTED" && previousStatus === "RECORDED") {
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
              reservedQuantity: 0,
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

      // Update the donation and inventory expiry dates safely.
      if (expiryDate !== undefined) {
        if (inventory) {
          if (
            inventory.reservedQuantity > 0 ||
            inventory.quantity !== donation.quantity ||
            inventory.status !== "AVAILABLE"
          ) {
            throw new Error("EXPIRY_UPDATE_NOT_SAFE");
          }

          if (newExpiryDate <= new Date()) {
            throw new Error("DONATION_EXPIRED");
          }

          inventory.expiryDate = newExpiryDate;
          await inventory.save({ session });
        }

        donation.expiryDate = newExpiryDate;
      }

      // Cancel a donation only when its inventory is untouched.
      if (status === "CANCELLED") {
        if (previousStatus !== "RECORDED") {
          if (
            !inventory ||
            inventory.reservedQuantity > 0 ||
            inventory.quantity !== donation.quantity ||
            inventory.quantity <= 0 ||
            inventory.status !== "AVAILABLE"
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
                reason: "Inventory removed because the donation was cancelled.",
              },
            ],
            { session },
          );
        }
      }

      // Expire the donation and its remaining inventory safely.
      if (status === "EXPIRED") {
        if (newExpiryDate > new Date()) {
          throw new Error("DONATION_NOT_YET_EXPIRED");
        }

        if (previousStatus !== "RECORDED") {
          if (!inventory) {
            throw new Error("INVENTORY_LINK_NOT_FOUND");
          }

          if (inventory.reservedQuantity > 0) {
            throw new Error("INVENTORY_EXPIRY_NOT_SAFE");
          }

          const remainingQuantity = inventory.quantity;

          inventory.status = "EXPIRED";
          await inventory.save({ session });

          if (remainingQuantity > 0) {
            await InventoryTransaction.create(
              [
                {
                  bloodBankId: bloodBank._id,
                  inventoryId: inventory._id,
                  transactionType: "EXPIRED",
                  quantity: remainingQuantity,
                  referenceId: donation._id,
                  reason: "Remaining inventory expired.",
                },
              ],
              { session },
            );
          }
        }
      }

      // Update donation fields.
      if (status !== undefined) {
        donation.status = status;
      }

      if (notes !== undefined) {
        donation.notes = notes;
      }

      await donation.save({ session });

      // Update the donor only after PROCESSED -> COMPLETED.
      if (previousStatus === "PROCESSED" && status === "COMPLETED") {
        const donor = await Donor.findById(donation.donorId).session(session);

        if (!donor) {
          throw new Error("DONOR_NOT_FOUND");
        }

        const verifiedDonationDate = new Date(donation.donationDate);

        if (
          !donor.lastDonationDate ||
          verifiedDonationDate > new Date(donor.lastDonationDate)
        ) {
          donor.lastDonationDate = verifiedDonationDate;
          await donor.save({ session });
        }

        await Notification.create(
          [
            {
              recipientId: donor.userId,
              type: "DONATION_COMPLETED",
              title: "Donation Completion Verified",
              message:
                "Your blood donation has been verified as completed by the blood bank.",
              relatedId: donation._id,
              relatedModel: "Donation",
            },
          ],
          { session },
        );
      }

      // Notify the donor after the donation is accepted.
      if (previousStatus === "RECORDED" && status === "ACCEPTED") {
        const donor = await Donor.findById(donation.donorId)
          .select("userId")
          .session(session);

        if (!donor) {
          throw new Error("DONOR_NOT_FOUND");
        }

        await Notification.create(
          [
            {
              recipientId: donor.userId,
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
      BLOOD_BANK_NOT_FOUND: [404, "Blood bank profile not found."],
      BLOOD_BANK_NOT_APPROVED: [
        403,
        "Your blood bank must be approved before managing donations.",
      ],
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
        "A cancelled, expired, or completed donation cannot be reactivated or have its expiry date changed.",
      ],
      CANCELLATION_NOT_SAFE: [
        409,
        "Cancellation is blocked because inventory may be reserved, consumed, or otherwise changed.",
      ],
      INVENTORY_EXPIRY_NOT_SAFE: [
        409,
        "Inventory cannot be expired while stock is reserved.",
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
        "Expiry date cannot be changed after inventory stock has been reserved, consumed, or changed.",
      ],
      DONATION_NOT_YET_EXPIRED: [
        400,
        "A donation cannot be marked expired before its expiry date.",
      ],
      DONATION_DATE_IN_FUTURE: [
        400,
        "A future-dated donation cannot be marked completed.",
      ],
      DONOR_NOT_FOUND: [404, "Associated donor profile not found."],
    };

    const knownError = errors[error.message];

    if (knownError) {
      return res.status(knownError[0]).json({
        message: knownError[1],
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid donation update data.",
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
