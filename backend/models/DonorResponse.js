
const mongoose = require("mongoose");

const donorResponseSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donor",
      required: true,
    },

    bloodRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodRequest",
      required: true,
    },

    responseStatus: {
      type: String,
      enum: ["INTERESTED", "DECLINED"],
      required: true,
    },

    respondedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// One response per donor for each blood request
donorResponseSchema.index(
  {
    donorId: 1,
    bloodRequestId: 1,
  },
  {
    unique: true,
  }
);

// Query responses by blood request
donorResponseSchema.index({
  bloodRequestId: 1,
  responseStatus: 1,
});

module.exports = mongoose.model(
  "DonorResponse",
  donorResponseSchema
);
