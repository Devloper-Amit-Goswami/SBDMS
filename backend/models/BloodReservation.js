
const mongoose = require("mongoose");

const bloodReservationSchema = new mongoose.Schema(
  {
    bloodRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodRequest",
      required: true,
    },

    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "RELEASED", "ISSUED"],
      default: "ACTIVE",
      required: true,
    },

    allocations: [
      {
        inventoryId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "BloodInventory",
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
          validate: {
            validator: Number.isInteger,
            message: "Allocation quantity must be a whole number.",
          },
        },
      },
    ],

    releasedAt: {
      type: Date,
      default: null,
    },

    issuedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Helps retrieve reservations for a request by status.
bloodReservationSchema.index({
  bloodRequestId: 1,
  status: 1,
});

// Helps retrieve a blood bank's reservations.
bloodReservationSchema.index({
  bloodBankId: 1,
  status: 1,
});

// A request can have only one active reservation.
bloodReservationSchema.index(
  { bloodRequestId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "ACTIVE",
    },
  }
);

module.exports = mongoose.model(
  "BloodReservation",
  bloodReservationSchema
);