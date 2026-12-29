
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donor",
      required: true,
    },

    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      required: true,
    },

    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodRequest",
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

    donationDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "RECORDED",
        "ACCEPTED",
        "PROCESSED",
        "COMPLETED",
        "USED",
        "EXPIRED",
        "CANCELLED",
      ],
      default: "RECORDED",
    },

    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common queries
donationSchema.index({
  donorId: 1,
  donationDate: -1,
});

donationSchema.index({
  bloodBankId: 1,
  donationDate: -1,
});

donationSchema.index({
  requestId: 1,
});

donationSchema.index({
  expiryDate: 1,
});

module.exports = mongoose.model("Donation", donationSchema);
