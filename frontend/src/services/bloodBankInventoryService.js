import API_URL from "./apiConfig";

const INVENTORY_URL = `${API_URL}/inventory`;

// Get blood bank inventory
export const getInventory = async (token) => {
  const response = await fetch(INVENTORY_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve blood inventory."
    );
  }

  return data;
};

// Add blood inventory
export const addInventory = async (token, inventoryData) => {
  const response = await fetch(INVENTORY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(inventoryData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to add blood inventory."
    );
  }

  return data;
};

// Update inventory metadata
export const updateInventory = async (
  token,
  inventoryId,
  inventoryData
) => {
  const response = await fetch(`${INVENTORY_URL}/${inventoryId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(inventoryData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update blood inventory."
    );
  }

  return data;
};

// Delete inventory
export const deleteInventory = async (token, inventoryId) => {
  const response = await fetch(`${INVENTORY_URL}/${inventoryId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to delete blood inventory."
    );
  }

  return data;
};