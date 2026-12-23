import API_URL from "./apiConfig";

const BLOOD_REQUEST_URL = `${API_URL}/blood-requests`;

// Create normal blood request
export const createBloodRequest = async (token, requestData) => {
  const response = await fetch(BLOOD_REQUEST_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create blood request.");
  }

  return data;
};

// Create emergency blood request
export const createEmergencyBloodRequest = async (token, requestData) => {
  const response = await fetch(`${BLOOD_REQUEST_URL}/emergency`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create emergency request.");
  }

  return data;
};

// Get all requests of logged-in hospital
export const getHospitalBloodRequests = async (token) => {
  const response = await fetch(BLOOD_REQUEST_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to retrieve blood requests.");
  }

  return data;
};

// Get individual request
export const getBloodRequestById = async (token, requestId) => {
  const response = await fetch(`${BLOOD_REQUEST_URL}/${requestId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to retrieve blood request.");
  }

  return data;
};

// Update submitted request
export const updateBloodRequest = async (token, requestId, requestData) => {
  const response = await fetch(`${BLOOD_REQUEST_URL}/${requestId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update blood request.");
  }

  return data;
};