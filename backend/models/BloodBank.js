const mongoose = require("mongoose");

const bloodBankSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    bloodBankName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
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
  },
  {
    timestamps: true,
  }
);

bloodBankSchema.index({
  location: "2dsphere",
});

module.exports = mongoose.model(
  "BloodBank",
  bloodBankSchema
);