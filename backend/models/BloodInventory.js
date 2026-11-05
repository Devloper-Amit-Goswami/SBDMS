const mongoose = require("mongoose");

const bloodInventorySchema = new mongoose.Schema(
  {
    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      required: true,
    },

    bloodGroup: {
      type: String,
      enum: [
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
      ],
      required: true,
    },

    bloodComponent: {
      type: String,
      enum: [
        "WHOLE_BLOOD",
        "RED_BLOOD_CELLS",
        "PLASMA",
        "PLATELETS",
      ],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
    },

    reservedQuantity: {
  type: Number,
  required: true,
  min: 0,
  default: 0,
  validate: {
    validator: function (value) {
      return value <= this.quantity;
    },
    message: "Reserved quantity cannot exceed total quantity.",
  },
},

    expiryDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "AVAILABLE",
        "RESERVED",
        "NEAR_EXPIRY",
        "EXPIRED",
        "CANCELLED",
        "DEPLETED"
      ],
      default: "AVAILABLE",
    },
  },
  {
    timestamps: true,
  }
);

bloodInventorySchema.index({
  bloodBankId: 1,
  bloodGroup: 1,
  bloodComponent: 1,
});

bloodInventorySchema.index({
  expiryDate: 1,
});

module.exports = mongoose.model(
  "BloodInventory",
  bloodInventorySchema
);