const mongoose = require("mongoose");
const BloodBank = require("../models/BloodBank");
const BloodRequest = require("../models/BloodRequest");
const BloodInventory = require("../models/BloodInventory");
const BloodReservation = require("../models/BloodReservation");
const InventoryTransaction = require("../models/InventoryTransaction");

const reserveBloodRequest = async (req, res) => {
  let session;

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid blood request ID.",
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

    if (bloodBank.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }

    session = await mongoose.startSession();

    let createdReservation;

    await session.withTransaction(async () => {
      const bloodRequest = await BloodRequest.findOne({
        _id: req.params.id,
        bloodBankId: bloodBank._id,
      }).session(session);

      if (!bloodRequest) {
        throw new Error("REQUEST_NOT_FOUND");
      }

      if (!["UNDER_REVIEW", "PROCESSING"].includes(bloodRequest.status)) {
        throw new Error("INVALID_REQUEST_STATUS");
      }

      if (
        !Number.isInteger(bloodRequest.quantity) ||
        bloodRequest.quantity < 1
      ) {
        throw new Error("INVALID_REQUEST_QUANTITY");
      }

      const existingReservation = await BloodReservation.findOne({
        bloodRequestId: bloodRequest._id,
        status: "ACTIVE",
      }).session(session);

      if (existingReservation) {
        throw new Error("ACTIVE_RESERVATION_EXISTS");
      }

      const now = new Date();

      // Prefer batches that expire first.
      // The $expr also supports older documents where
      // reservedQuantity has not yet been stored.
      const batches = await BloodInventory.find({
        bloodBankId: bloodBank._id,
        bloodGroup: bloodRequest.bloodGroup,
        bloodComponent: bloodRequest.bloodComponent,
        expiryDate: { $gt: now },
        status: { $nin: ["EXPIRED", "CANCELLED"] },
        $expr: {
          $gt: ["$quantity", { $ifNull: ["$reservedQuantity", 0] }],
        },
      })
        .sort({ expiryDate: 1, createdAt: 1, _id: 1 })
        .session(session);

      let remaining = bloodRequest.quantity;
      const allocations = [];

      for (const batch of batches) {
        if (remaining === 0) break;

        const physicalQuantity = batch.quantity;
        const alreadyReserved = batch.reservedQuantity || 0;
        const available = physicalQuantity - alreadyReserved;

        if (available <= 0) continue;

        const allocatedQuantity = Math.min(available, remaining);

        allocations.push({
          inventoryId: batch._id,
          quantity: allocatedQuantity,
        });

        remaining -= allocatedQuantity;
      }

      if (remaining > 0) {
        throw new Error("INSUFFICIENT_INVENTORY");
      }

      // Create the reservation inside the same transaction.
      const reservationRecords = await BloodReservation.create(
        [
          {
            bloodRequestId: bloodRequest._id,
            bloodBankId: bloodBank._id,
            status: "ACTIVE",
            allocations,
          },
        ],
        { session },
      );

      createdReservation = reservationRecords[0];

      for (const allocation of allocations) {
        // Atomic availability check prevents two concurrent
        // reservations from exceeding the batch quantity.
        const updatedBatch = await BloodInventory.findOneAndUpdate(
          {
            _id: allocation.inventoryId,
            bloodBankId: bloodBank._id,
            expiryDate: { $gt: now },
            status: { $nin: ["EXPIRED", "CANCELLED"] },
            $expr: {
              $gte: [
                {
                  $subtract: [
                    "$quantity",
                    {
                      $ifNull: ["$reservedQuantity", 0],
                    },
                  ],
                },
                allocation.quantity,
              ],
            },
          },
          {
            $inc: {
              reservedQuantity: allocation.quantity,
            },
            $set: {
              status: "RESERVED",
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!updatedBatch) {
          throw new Error("INVENTORY_CHANGED");
        }

        await InventoryTransaction.create(
          [
            {
              bloodBankId: bloodBank._id,
              inventoryId: allocation.inventoryId,
              transactionType: "RESERVED",
              quantity: allocation.quantity,
              referenceId: createdReservation._id,
              reason: `Stock reserved for blood request ${bloodRequest._id}.`,
            },
          ],
          { session },
        );
      }

      // The entire request is now reserved.
      const updatedRequest = await BloodRequest.findOneAndUpdate(
        {
          _id: bloodRequest._id,
          bloodBankId: bloodBank._id,
          status: {
            $in: ["UNDER_REVIEW", "PROCESSING"],
          },
        },
        {
          $set: {
            status: "MATCHED",
          },
        },
        {
          session,
          returnDocument: "after",
          runValidators: true,
        },
      );

      if (!updatedRequest) {
        throw new Error("REQUEST_STATUS_CHANGED");
      }
    });

    return res.status(201).json({
      message: "Blood stock reserved successfully.",
      reservation: createdReservation,
    });
  } catch (error) {
    console.error("Reserve blood request error:", error.message);

    const knownErrors = {
      REQUEST_NOT_FOUND: [404, "Blood request not found for this blood bank."],
      INVALID_REQUEST_STATUS: [
        409,
        "The request must be under review or processing before stock can be reserved.",
      ],
      INVALID_REQUEST_QUANTITY: [
        400,
        "The request quantity must be a positive whole number.",
      ],
      ACTIVE_RESERVATION_EXISTS: [
        409,
        "This request already has an active reservation.",
      ],
      INSUFFICIENT_INVENTORY: [
        409,
        "Insufficient unexpired inventory is available to reserve the full request.",
      ],
      INVENTORY_CHANGED: [
        409,
        "Inventory changed during reservation. No reservation was committed; please retry.",
      ],
      REQUEST_STATUS_CHANGED: [
        409,
        "The request status changed during reservation. No reservation was committed.",
      ],
    };

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This request already has an active reservation.",
      });
    }

    if (knownErrors[error.message]) {
      const [status, message] = knownErrors[error.message];

      return res.status(status).json({ message });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid reservation data.",
      });
    }

    return res.status(500).json({
      message: "Server error while reserving blood stock.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const releaseBloodReservation = async (req, res) => {
  let session;

  try {
    if (!mongoose.isValidObjectId(req.params.reservationId)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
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

    if (bloodBank.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }

    session = await mongoose.startSession();

    let releasedReservation;

    await session.withTransaction(async () => {
      const reservation = await BloodReservation.findOne({
        _id: req.params.reservationId,
        bloodBankId: bloodBank._id,
        status: "ACTIVE",
      }).session(session);

      if (!reservation) {
        throw new Error("ACTIVE_RESERVATION_NOT_FOUND");
      }

      const bloodRequest = await BloodRequest.findOne({
        _id: reservation.bloodRequestId,
        bloodBankId: bloodBank._id,
      }).session(session);

      if (!bloodRequest) {
        throw new Error("REQUEST_NOT_FOUND");
      }

      // Only a matched, unfulfilled request can be released.
      if (bloodRequest.status !== "MATCHED") {
        throw new Error("INVALID_REQUEST_STATUS");
      }

      for (const allocation of reservation.allocations) {
        const inventory = await BloodInventory.findOneAndUpdate(
          {
            _id: allocation.inventoryId,
            bloodBankId: bloodBank._id,
            reservedQuantity: {
              $gte: allocation.quantity,
            },
          },
          {
            $inc: {
              reservedQuantity: -allocation.quantity,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!inventory) {
          throw new Error("INVENTORY_RESERVATION_MISMATCH");
        }

        const remainingReserved = inventory.reservedQuantity || 0;

        let nextStatus;

        if (inventory.expiryDate <= new Date()) {
          nextStatus = "EXPIRED";
        } else if (remainingReserved >= inventory.quantity) {
          nextStatus = "RESERVED";
        } else {
          nextStatus = "AVAILABLE";
        }

        inventory.status = nextStatus;
        await inventory.save({ session });

        await InventoryTransaction.create(
          [
            {
              bloodBankId: bloodBank._id,
              inventoryId: allocation.inventoryId,
              transactionType: "RELEASED",
              quantity: allocation.quantity,
              referenceId: reservation._id,
              reason: `Reserved stock released for blood request ${bloodRequest._id}.`,
            },
          ],
          { session },
        );
      }

      reservation.status = "RELEASED";
      reservation.releasedAt = new Date();
      await reservation.save({ session });

      bloodRequest.status = "UNDER_REVIEW";
      await bloodRequest.save({ session });

      releasedReservation = reservation;
    });

    return res.status(200).json({
      message: "Blood reservation released successfully.",
      reservation: releasedReservation,
    });
  } catch (error) {
    console.error("Release blood reservation error:", error.message);

    const knownErrors = {
      ACTIVE_RESERVATION_NOT_FOUND: [
        404,
        "Active reservation not found for this blood bank.",
      ],
      REQUEST_NOT_FOUND: [404, "Associated blood request not found."],
      INVALID_REQUEST_STATUS: [
        409,
        "Only a matched, unfulfilled request can have its reservation released.",
      ],
      INVENTORY_RESERVATION_MISMATCH: [
        409,
        "Inventory reservation quantities do not match. No changes were committed.",
      ],
    };

    if (knownErrors[error.message]) {
      const [status, message] = knownErrors[error.message];
      return res.status(status).json({ message });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid reservation data.",
      });
    }

    return res.status(500).json({
      message: "Server error while releasing blood reservation.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const issueBloodReservation = async (req, res) => {
  let session;

  try {
    if (!mongoose.isValidObjectId(req.params.reservationId)) {
      return res.status(400).json({
        message: "Invalid reservation ID.",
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

    if (bloodBank.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Your blood bank account is not approved yet. Please wait for administrator verification.",
      });
    }

    session = await mongoose.startSession();

    let issuedReservation;

    await session.withTransaction(async () => {
      const reservation = await BloodReservation.findOne({
        _id: req.params.reservationId,
        bloodBankId: bloodBank._id,
        status: "ACTIVE",
      }).session(session);

      if (!reservation) {
        throw new Error("ACTIVE_RESERVATION_NOT_FOUND");
      }

      const bloodRequest = await BloodRequest.findOne({
        _id: reservation.bloodRequestId,
        bloodBankId: bloodBank._id,
      }).session(session);

      if (!bloodRequest) {
        throw new Error("REQUEST_NOT_FOUND");
      }

      if (bloodRequest.status !== "MATCHED") {
        throw new Error("INVALID_REQUEST_STATUS");
      }

      if (!reservation.allocations.length) {
        throw new Error("EMPTY_RESERVATION");
      }

      // Validate all allocations before changing stock.
      for (const allocation of reservation.allocations) {
        const inventory = await BloodInventory.findOne({
          _id: allocation.inventoryId,
          bloodBankId: bloodBank._id,
          bloodGroup: bloodRequest.bloodGroup,
          bloodComponent: bloodRequest.bloodComponent,
          expiryDate: { $gt: new Date() },
          status: "RESERVED",
          quantity: { $gte: allocation.quantity },
          reservedQuantity: { $gte: allocation.quantity },
        }).session(session);

        if (!inventory) {
          throw new Error("INVENTORY_RESERVATION_MISMATCH");
        }
      }

      // Consume the reserved stock and write audit records.
      for (const allocation of reservation.allocations) {
        const inventory = await BloodInventory.findOneAndUpdate(
          {
            _id: allocation.inventoryId,
            bloodBankId: bloodBank._id,
            bloodGroup: bloodRequest.bloodGroup,
            bloodComponent: bloodRequest.bloodComponent,
            expiryDate: { $gt: new Date() },
            status: "RESERVED",
            quantity: { $gte: allocation.quantity },
            reservedQuantity: { $gte: allocation.quantity },
          },
          {
            $inc: {
              quantity: -allocation.quantity,
              reservedQuantity: -allocation.quantity,
            },
          },
          {
            session,
            returnDocument: "after",
          },
        );

        if (!inventory) {
          throw new Error("INVENTORY_RESERVATION_MISMATCH");
        }

        inventory.status =
          inventory.quantity === 0
            ? "DEPLETED"
            : inventory.reservedQuantity >= inventory.quantity
              ? "RESERVED"
              : "AVAILABLE";

        await inventory.save({ session });

        await InventoryTransaction.create(
          [
            {
              bloodBankId: bloodBank._id,
              inventoryId: allocation.inventoryId,
              transactionType: "REQUEST_OUT",
              quantity: allocation.quantity,
              referenceId: reservation._id,
              reason: `Blood issued for fulfilled request ${bloodRequest._id}.`,
            },
          ],
          { session },
        );
      }

      reservation.status = "ISSUED";
      reservation.issuedAt = new Date();
      await reservation.save({ session });

      bloodRequest.status = "FULFILLED";
      await bloodRequest.save({ session });

      issuedReservation = reservation;
    });

    return res.status(200).json({
      message: "Reserved blood issued successfully.",
      reservation: issuedReservation,
    });
  } catch (error) {
    console.error("Issue blood error:", error.message);

    const knownErrors = {
      ACTIVE_RESERVATION_NOT_FOUND: [
        404,
        "Active reservation not found for this blood bank.",
      ],
      REQUEST_NOT_FOUND: [404, "Associated blood request not found."],
      INVALID_REQUEST_STATUS: [
        409,
        "Only a matched request can be fulfilled by issuing its reservation.",
      ],
      EMPTY_RESERVATION: [409, "The reservation has no stock allocations."],
      INVENTORY_RESERVATION_MISMATCH: [
        409,
        "Reserved inventory is no longer valid. No changes were committed.",
      ],
    };

    if (knownErrors[error.message]) {
      const [status, message] = knownErrors[error.message];
      return res.status(status).json({ message });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid reservation data.",
      });
    }

    return res.status(500).json({
      message: "Server error while issuing reserved blood.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  reserveBloodRequest,
  releaseBloodReservation,
  issueBloodReservation,
};
