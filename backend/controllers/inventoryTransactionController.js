const InventoryTransaction = require("../models/InventoryTransaction");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");

// Create inventory transaction
const createInventoryTransaction = async (req, res) => {
  try {
    const {
      inventoryId,
      transactionType,
      quantity,
      referenceId,
      reason,
    } = req.body;

    if (
      !inventoryId ||
      !transactionType ||
      quantity === undefined
    ) {
      return res.status(400).json({
        message:
          "Inventory ID, transaction type and quantity are required.",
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

    const inventory = await BloodInventory.findOne({
      _id: inventoryId,
      bloodBankId: bloodBank._id,
    });

    if (!inventory) {
      return res.status(404).json({
        message: "Inventory record not found.",
      });
    }

    const transaction =
      await InventoryTransaction.create({
        bloodBankId: bloodBank._id,
        inventoryId: inventory._id,
        transactionType,
        quantity,
        referenceId: referenceId || null,
        reason,
      });

    res.status(201).json({
      message:
        "Inventory transaction recorded successfully.",
      transaction,
    });
  } catch (error) {
    console.error(
      "Create inventory transaction error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while recording inventory transaction.",
    });
  }
};

// Get inventory transactions
const getInventoryTransactions = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      userId: req.user.userId,
    });

    if (!bloodBank) {
      return res.status(404).json({
        message: "Blood bank profile not found.",
      });
    }

    const transactions =
      await InventoryTransaction.find({
        bloodBankId: bloodBank._id,
      })
        .populate(
          "inventoryId",
          "bloodGroup bloodComponent quantity expiryDate status"
        )
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      transactions,
    });
  } catch (error) {
    console.error(
      "Get inventory transactions error:",
      error.message
    );

    res.status(500).json({
      message:
        "Server error while retrieving inventory transactions.",
    });
  }
};

// Get transactions for a specific inventory record
const getInventoryTransactionsByInventory =
  async (req, res) => {
    try {
      const bloodBank = await BloodBank.findOne({
        userId: req.user.userId,
      });

      if (!bloodBank) {
        return res.status(404).json({
          message: "Blood bank profile not found.",
        });
      }

      const inventory = await BloodInventory.findOne({
        _id: req.params.inventoryId,
        bloodBankId: bloodBank._id,
      });

      if (!inventory) {
        return res.status(404).json({
          message: "Inventory record not found.",
        });
      }

      const transactions =
        await InventoryTransaction.find({
          inventoryId: inventory._id,
          bloodBankId: bloodBank._id,
        }).sort({
          createdAt: -1,
        });

      res.status(200).json({
        transactions,
      });
    } catch (error) {
      console.error(
        "Get inventory-specific transactions error:",
        error.message
      );

      res.status(500).json({
        message:
          "Server error while retrieving inventory transactions.",
      });
    }
  };

module.exports = {
  createInventoryTransaction,
  getInventoryTransactions,
  getInventoryTransactionsByInventory,
};