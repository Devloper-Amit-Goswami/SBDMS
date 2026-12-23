import API_URL from "./apiConfig";

const HOSPITAL_URL = `${API_URL}/hospitals`;

export const getHospitalProfile = async (token) => {
  const response = await fetch(`${HOSPITAL_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch hospital profile."
    );
  }

  return data;
};

export const createHospitalProfile = async (token, profileData) => {
  const response = await fetch(`${HOSPITAL_URL}/profile`, {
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
      data.message || "Failed to create hospital profile."
    );
  }

  return data;
};

export const updateHospitalProfile = async (token, profileData) => {
  const response = await fetch(`${HOSPITAL_URL}/profile`, {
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
      data.message || "Failed to update hospital profile."
    );
  }

  return data;
};