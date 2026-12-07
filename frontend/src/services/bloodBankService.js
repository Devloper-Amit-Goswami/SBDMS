
const API_URL = "http://localhost:5000/api/blood-banks";

// Get logged-in blood bank profile
export const getBloodBankProfile = async (token) => {
  const response = await fetch(`${API_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch blood bank profile."
    );
  }

  return data;
};

// Create blood bank profile
export const createBloodBankProfile = async (token, profileData) => {
  const response = await fetch(`${API_URL}/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create blood bank profile."
    );
  }

  return data;
};

// Update blood bank profile
export const updateBloodBankProfile = async (token, profileData) => {
  const response = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update blood bank profile."
    );
  }

  return data;
};
