const mongoose = require("mongoose");
const BloodInventory = require("../models/BloodInventory");
const BloodBank = require("../models/BloodBank");
const InventoryTransaction = require("../models/InventoryTransaction");

const getApprovedBloodBank = async (userId) => {
  const bloodBank = await BloodBank.findOne({ userId });

  if (!bloodBank) {
    return {
      bloodBank: null,
      error: "Blood bank profile not found.",
      status: 404,
    };
  }

  if (bloodBank.verificationStatus !== "APPROVED") {
    return {
      bloodBank: null,
      error:
        "Your blood bank account is not approved yet. Please wait for administrator verification.",
      status: 403,
    };
  }

  return {
    bloodBank,
    error: null,
    status: 200,
  };
};

// Add blood inventory
const addInventory = async (req, res) => {
  try {
    const { bloodGroup, bloodComponent, quantity, expiryDate } = req.body;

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

    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive whole number.",
      });
    }

    const parsedExpiryDate = new Date(expiryDate);

    if (Number.isNaN(parsedExpiryDate.getTime())) {
      return res.status(400).json({
        message: "A valid expiry date is required.",
      });
    }

    if (parsedExpiryDate <= new Date()) {
      return res.status(400).json({
        message: "Expired blood inventory cannot be added as available stock.",
      });
    }

    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const inventory = await BloodInventory.create({
      bloodBankId: bloodBank._id,
      bloodGroup,
      bloodComponent,
      quantity: parsedQuantity,
      expiryDate: parsedExpiryDate,
      status: "AVAILABLE",
    });

    res.status(201).json({
      message: "Blood inventory added successfully.",
      inventory,
    });
  } catch (error) {
    console.error("Add inventory error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid blood inventory data.",
      });
    }

    return res.status(500).json({
      message: "Server error while adding blood inventory.",
    });
  }
};

// Get blood bank inventory

// Get blood bank inventory and synchronize expired stock
const getInventory = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const currentDate = new Date();

    // Mark expired, unreserved inventory as EXPIRED.
    // Reserved stock is deliberately excluded to protect
    // existing reservation workflows.
    await BloodInventory.updateMany(
      {
        bloodBankId: bloodBank._id,
        expiryDate: { $lte: currentDate },
        status: { $in: ["AVAILABLE", "NEAR_EXPIRY"] },
        reservedQuantity: 0,
      },
      {
        $set: {
          status: "EXPIRED",
        },
      },
    );

    const inventory = await BloodInventory.find({
      bloodBankId: bloodBank._id,
    }).sort({
      expiryDate: 1,
    });

    return res.status(200).json({
      inventory,
    });
  } catch (error) {
    console.error("Get inventory error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving blood inventory.",
    });
  }
};

// Update blood inventory
// Update inventory metadata without bypassing stock workflows
const updateInventory = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid inventory ID.",
      });
    }

    const forbiddenFields = ["quantity", "status", "bloodBankId"];

    const attemptedForbiddenField = forbiddenFields.find(
      (field) => req.body[field] !== undefined,
    );

    if (attemptedForbiddenField) {
      return res.status(400).json({
        message:
          `The "${attemptedForbiddenField}" field cannot be changed directly. ` +
          "Use the appropriate inventory workflow.",
      });
    }

    const allowedFields = ["expiryDate"];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No permitted fields provided for update.",
      });
    }

    // Check whether the inventory record exists
    const existingInventory = await BloodInventory.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    });

    if (!existingInventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    // Check whether the inventory has transaction history
    const existingTransaction = await InventoryTransaction.exists({
      inventoryId: existingInventory._id,
      bloodBankId: bloodBank._id,
    });

    if (existingTransaction) {
      return res.status(409).json({
        message:
          "Inventory with transaction history cannot be modified. Preserve it for audit purposes.",
      });
    }

    if (updates.expiryDate !== undefined) {
      const newExpiryDate = new Date(updates.expiryDate);

      if (
        Number.isNaN(newExpiryDate.getTime()) ||
        newExpiryDate <= new Date()
      ) {
        return res.status(400).json({
          message: "A valid future expiry date is required.",
        });
      }

      if (
        existingInventory.status !== "AVAILABLE" ||
        existingInventory.reservedQuantity > 0 ||
        existingInventory.quantity <= 0
      ) {
        return res.status(400).json({
          message:
            "Expiry date cannot be changed for reserved, processed, depleted, or unavailable inventory.",
        });
      }

      updates.expiryDate = newExpiryDate;
    }

    const inventory = await BloodInventory.findOneAndUpdate(
      {
        _id: req.params.id,
        bloodBankId: bloodBank._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    return res.status(200).json({
      message: "Blood inventory metadata updated successfully.",
      inventory,
    });
  } catch (error) {
    console.error("Update inventory error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid inventory update data.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating blood inventory.",
    });
  }
};

// Delete blood inventory
// Delete inventory only when it has no linked history
const deleteInventory = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid inventory ID.",
      });
    }

    const inventory = await BloodInventory.findOne({
      _id: req.params.id,
      bloodBankId: bloodBank._id,
    });

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    if (
      inventory.quantity > 0 ||
      inventory.reservedQuantity > 0 ||
      inventory.status === "RESERVED"
    ) {
      return res.status(400).json({
        message:
          "Inventory with remaining or reserved stock cannot be deleted.",
      });
    }

    const existingTransaction = await InventoryTransaction.exists({
      inventoryId: inventory._id,
      bloodBankId: bloodBank._id,
    });

    if (existingTransaction) {
      return res.status(409).json({
        message:
          "Inventory with transaction history cannot be deleted. Preserve it for audit purposes.",
      });
    }

    await inventory.deleteOne();

    return res.status(200).json({
      message: "Blood inventory deleted successfully.",
    });
  } catch (error) {
    console.error("Delete inventory error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting blood inventory.",
    });
  }
};

module.exports = {
  addInventory,
  getInventory,
  updateInventory,
  deleteInventory,
};
