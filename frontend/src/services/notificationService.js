import API_URL from "./apiConfig";

const NOTIFICATION_URL = `${API_URL}/notifications`;

// Get all notifications
export const getNotifications = async (token) => {
  const response = await fetch(NOTIFICATION_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch notifications.");
  }

  return data;
};

// Mark one notification as read
export const markNotificationAsRead = async (token, id) => {
  const response = await fetch(`${NOTIFICATION_URL}/${id}/read`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update notification.");
  }

  return data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (token) => {
  const response = await fetch(`${NOTIFICATION_URL}/read-all`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update notifications.");
  }

  return data;
};