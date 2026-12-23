import API_URL from "./apiConfig";

const DONOR_URL = `${API_URL}/donors`;

// Get donor profile
export const getDonorProfile = async (token) => {
  const response = await fetch(`${DONOR_URL}/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch donor profile.");
  }

  return data;
};

// Update donor profile
export const updateDonorProfile = async (token, profileData) => {
  const response = await fetch(`${DONOR_URL}/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update donor profile.");
  }

  return data;
};

// Create donor profile
export const createDonorProfile = async (token, profileData) => {
  const response = await fetch(`${DONOR_URL}/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create donor profile.");
  }

  return data;
};

// Get blood requests matching the donor
export const getMatchingBloodRequests = async (token) => {
  const response = await fetch(`${DONOR_URL}/matching-requests`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch matching blood requests.");
  }

  return data;
};

// Respond to a blood request
export const respondToBloodRequest = async (
  token,
  requestId,
  responseStatus
) => {
  const response = await fetch(`${DONOR_URL}/requests/${requestId}/respond`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ responseStatus }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to submit your response.");
  }

  return data;
};