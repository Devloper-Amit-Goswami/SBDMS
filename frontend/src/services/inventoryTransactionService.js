
const API_URL = "http://localhost:5000/api/inventory-transactions";

// Get all inventory transactions
export const getInventoryTransactions = async (token) => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve inventory transactions."
    );
  }

  return data;
};

// Create an inventory adjustment transaction
export const createInventoryTransaction = async (
  token,
  transactionData
) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(transactionData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create inventory transaction."
    );
  }

  return data;
};

// Get transactions for a specific inventory record
export const getInventoryTransactionsByInventory = async (
  token,
  inventoryId
) => {
  const response = await fetch(
    `${API_URL}/inventory/${inventoryId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve inventory transactions."
    );
  }

  return data;
};
