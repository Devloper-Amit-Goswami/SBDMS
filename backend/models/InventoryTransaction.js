const mongoose = require("mongoose");

const inventoryTransactionSchema = new mongoose.Schema(
  {
    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      required: true,
    },

    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodInventory",
      required: true,
    },

    transactionType: {
      type: String,
      enum: [
        "DONATION_IN",
        "REQUEST_OUT",
        "ADJUSTMENT",
        "EXPIRED",
        "RESERVED",
        "RELEASED",
      ],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    reason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

inventoryTransactionSchema.index({
  bloodBankId: 1,
  createdAt: -1,
});

inventoryTransactionSchema.index({
  inventoryId: 1,
  createdAt: -1,
});

module.exports = mongoose.model(
  "InventoryTransaction",
  inventoryTransactionSchema
);