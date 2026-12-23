import API_URL from "./apiConfig";

const BLOOD_BANK_URL = `${API_URL}/blood-banks`;

// Reserve blood for a request
export const reserveBloodRequest = async (token, requestId) => {
  const response = await fetch(
    `${BLOOD_BANK_URL}/requests/${requestId}/reserve`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to reserve blood.");
  }

  return data;
};

// Release an active reservation
export const releaseBloodReservation = async (token, reservationId) => {
  const response = await fetch(
    `${BLOOD_BANK_URL}/reservations/${reservationId}/release`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to release reservation.");
  }

  return data;
};

// Issue reserved blood
export const issueBloodReservation = async (token, reservationId) => {
  const response = await fetch(
    `${BLOOD_BANK_URL}/reservations/${reservationId}/issue`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to issue reserved blood.");
  }

  return data;
};