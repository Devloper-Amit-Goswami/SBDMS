import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

function HospitalNotificationList() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications(token);
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
    } else {
      setError("Authentication token not found. Please log in again.");
      setLoading(false);
    }
  }, [token]);

  const handleMarkAsRead = async (id) => {
    try {
      const data = await markNotificationAsRead(token, id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? data.notification : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setUpdating(true);
      setError("");

      await markAllNotificationsAsRead(token);

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Hospital Notifications
            </h1>

            <p className="mt-2 text-gray-600">
              You have {unreadCount} unread notifications.
            </p>
          </div>

          <button
            onClick={() => navigate("/hospital/dashboard")}
            className="rounded-md bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-md bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {/* Mark All as Read */}
        {unreadCount > 0 && (
          <div className="mb-4 text-right">
            <button
              onClick={handleMarkAllAsRead}
              disabled={updating}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {updating ? "Updating..." : "Mark All as Read"}
            </button>
          </div>
        )}

        {/* Notifications */}
        {notifications.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              No Notifications
            </h2>
            <p className="mt-2 text-gray-500">
              You don't have any notifications yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5 shadow-sm ${
                  notification.isRead
                    ? "border-gray-200 bg-white"
                    : "border-blue-200 bg-blue-50"
                }`}
              >
                <div className="flex-1">
                  <h2 className="font-semibold text-gray-800">
                    {notification.title}
                  </h2>

                  <p className="mt-2 text-sm text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {notification.type} |{" "}
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>

                {!notification.isRead ? (
                  <button
                    onClick={() => handleMarkAsRead(notification._id)}
                    className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                  >
                    Mark as Read
                  </button>
                ) : (
                  <span className="text-sm font-medium text-green-700">
                    Read
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HospitalNotificationList;