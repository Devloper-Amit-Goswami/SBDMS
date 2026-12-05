
const API_URL = "http://localhost:5000/api/donations";

// Get donation history of the logged-in donor
export const getMyDonationHistory = async (token) => {
  const response = await fetch(`${API_URL}/my-history`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch donation history."
    );
  }

  return data;
};
