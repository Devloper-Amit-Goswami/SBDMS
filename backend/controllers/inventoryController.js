const BloodInventory = require("../models/BloodInventory");
const BloodBank = require("../models/BloodBank");

// Add blood inventory
const addInventory = async (req, res) => {
  try {
    const {
      bloodGroup,
      bloodComponent,
      quantity,
      expiryDate,
    } = req.body;

    if (
      !bloodGroup ||
      !bloodComponent ||
      quantity === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        message:
          "Blood group, blood component, quantity and expiry date are required.",
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than zero.",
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

    const inventory = await BloodInventory.create({
      bloodBankId: bloodBank._id,
      bloodGroup,
      bloodComponent,
      quantity,
      expiryDate,
      status: "AVAILABLE",
    });

    res.status(201).json({
      message: "Blood inventory added successfully.",
      inventory,
    });
  } catch (error) {
    console.error(
      "Add inventory error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while adding blood inventory.",
    });
  }
};

// Get blood bank inventory
const getInventory = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const inventory = await BloodInventory.find({
      bloodBankId: bloodBank._id,
    }).sort({
      expiryDate: 1,
    });

    res.status(200).json({
      inventory,
    });
  } catch (error) {
    console.error(
      "Get inventory error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving blood inventory.",
    });
  }
};

// Update blood inventory
const updateInventory = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const allowedFields = [
      "bloodGroup",
      "bloodComponent",
      "quantity",
      "expiryDate",
      "status",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.quantity !== undefined &&
      updates.quantity < 0
    ) {
      return res.status(400).json({
        message: "Quantity cannot be negative.",
      });
    }

    const inventory =
      await BloodInventory.findOneAndUpdate(
        {
          _id: req.params.id,
          bloodBankId: bloodBank._id,
        },
        updates,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    res.status(200).json({
      message:
        "Blood inventory updated successfully.",
      inventory,
    });
  } catch (error) {
    console.error(
      "Update inventory error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while updating blood inventory.",
    });
  }
};

// Delete blood inventory
const deleteInventory = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const inventory =
      await BloodInventory.findOneAndDelete({
        _id: req.params.id,
        bloodBankId: bloodBank._id,
      });

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    res.status(200).json({
      message:
        "Blood inventory deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete inventory error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while deleting blood inventory.",
    });
  }
};

module.exports = {
  addInventory,
  getInventory,
  updateInventory,
  deleteInventory,
};