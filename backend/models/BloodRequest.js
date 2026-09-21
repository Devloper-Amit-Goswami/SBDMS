const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },

    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      default: null,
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
      min: 1,
    },

    urgencyLevel: {
      type: String,
      enum: [
        "NORMAL",
        "URGENT",
        "EMERGENCY",
      ],
      default: "NORMAL",
    },

    reason: {
      type: String,
      trim: true,
    },

    requiredDate: {
      type: Date,
      required: true,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
      },

      coordinates: {
        type: [Number],
      },
    },

    status: {
      type: String,
      enum: [
        "SUBMITTED",
        "UNDER_REVIEW",
        "PROCESSING",
        "MATCHED",
        "FULFILLED",
        "CANCELLED",
        "EXPIRED",
        "REJECTED",
      ],
      default: "SUBMITTED",
    },
  },
  {
    timestamps: true,
  }
);

// Geospatial index
bloodRequestSchema.index({
  location: "2dsphere",
});

module.exports = mongoose.model(
  "BloodRequest",
  bloodRequestSchema
);