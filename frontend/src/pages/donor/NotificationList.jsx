
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

function NotificationList() {
  const { token } = useAuth();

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
    fetchNotifications();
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
    return <p>Loading notifications...</p>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2>Notifications</h2>
          <p>You have {unreadCount} unread notifications.</p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={updating}
            style={styles.button}
          >
            {updating ? "Updating..." : "Mark All as Read"}
          </button>
        )}
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {notifications.length === 0 ? (
        <p>No notifications available.</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification._id}
            style={{
              ...styles.notification,
              backgroundColor: notification.isRead
                ? "#ffffff"
                : "#eef6ff",
            }}
          >
            <div>
              <h3>{notification.title}</h3>
              <p>{notification.message}</p>

              <small>
                {notification.type} |{" "}
                {new Date(notification.createdAt).toLocaleString()}
              </small>
            </div>

            {!notification.isRead && (
              <button
                onClick={() => handleMarkAsRead(notification._id)}
                style={styles.readButton}
              >
                Mark as Read
              </button>
            )}

            {notification.isRead && (
              <small style={styles.readLabel}>Read</small>
            )}
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "900px",
    margin: "30px auto",
    padding: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "25px",
  },
  notification: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    padding: "18px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  button: {
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  readButton: {
    padding: "8px 12px",
    cursor: "pointer",
  },
  readLabel: {
    color: "green",
  },
  error: {
    color: "red",
  },
};

export default NotificationList;
