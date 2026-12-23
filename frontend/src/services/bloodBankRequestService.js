import API_URL from "./apiConfig";

const BLOOD_BANK_URL = `${API_URL}/blood-banks`;

export const getBloodBankRequests = async (token) => {
  const response = await fetch(`${BLOOD_BANK_URL}/requests`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch blood requests."
    );
  }

  return data;
};

export const claimBloodRequest = async (token, requestId) => {
  const response = await fetch(
    `${BLOOD_BANK_URL}/requests/${requestId}/claim`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to claim blood request."
    );
  }

  return data;
};