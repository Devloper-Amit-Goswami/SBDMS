const InventoryTransaction = require("../models/InventoryTransaction");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");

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

// Create inventory transaction
// Create a manual inventory adjustment transaction
const createInventoryTransaction = async (req, res) => {
  try {
    const { inventoryId, transactionType, quantity, referenceId, reason } =
      req.body;

    if (!inventoryId || !transactionType || quantity === undefined) {
      return res.status(400).json({
        message: "Inventory ID, transaction type and quantity are required.",
      });
    }

    // Generic transaction creation is restricted to adjustments.
    // Other transaction types must be created by their workflows.
    if (transactionType !== "ADJUSTMENT") {
      return res.status(400).json({
        message:
          "Only ADJUSTMENT transactions can be recorded through this endpoint.",
      });
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive number.",
      });
    }

    if (referenceId) {
      return res.status(400).json({
        message: "Reference IDs are managed by the corresponding workflow.",
      });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "A reason is required for manual inventory adjustments.",
      });
    }

    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const inventory = await BloodInventory.findOne({
      _id: inventoryId,
      bloodBankId: bloodBank._id,
    });

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    const transaction = await InventoryTransaction.create({
      bloodBankId: bloodBank._id,
      inventoryId: inventory._id,
      transactionType: "ADJUSTMENT",
      quantity: Number(quantity),
      referenceId: null,
      reason: reason.trim(),
    });

    return res.status(201).json({
      message: "Inventory adjustment recorded successfully.",
      transaction,
    });
  } catch (error) {
    console.error("Create inventory transaction error:", error.message);

    return res.status(500).json({
      message: "Server error while recording inventory transaction.",
    });
  }
};

// Get inventory transactions
const getInventoryTransactions = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const transactions = await InventoryTransaction.find({
      bloodBankId: bloodBank._id,
    })
      .populate(
        "inventoryId",
        "bloodGroup bloodComponent quantity expiryDate status",
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      transactions,
    });
  } catch (error) {
    console.error("Get inventory transactions error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving inventory transactions.",
    });
  }
};

// Get transactions for a specific inventory record
const getInventoryTransactionsByInventory = async (req, res) => {
  try {
    const result = await getApprovedBloodBank(req.user.userId);

    if (!result.bloodBank) {
      return res.status(result.status).json({
        message: result.error,
      });
    }

    const bloodBank = result.bloodBank;

    const inventory = await BloodInventory.findOne({
      _id: req.params.inventoryId,
      bloodBankId: bloodBank._id,
    });

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    const transactions = await InventoryTransaction.find({
      inventoryId: inventory._id,
      bloodBankId: bloodBank._id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      transactions,
    });
  } catch (error) {
    console.error("Get inventory-specific transactions error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving inventory transactions.",
    });
  }
};

module.exports = {
  createInventoryTransaction,
  getInventoryTransactions,
  getInventoryTransactionsByInventory,
};
