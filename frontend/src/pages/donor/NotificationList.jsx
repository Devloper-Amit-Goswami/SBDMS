
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationService";

function NotificationList() {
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
    }
  }, [token]);

  const handleMarkAsRead = async (id) => {
    try {
      setError("");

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

  const readCount = notifications.length - unreadCount;
  const totalCount = notifications.length;

  if (loading) {
    return (
      <div style={styles.container}>
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>My Notifications</h1>
          <p style={styles.subtitle}>
            Stay updated with your blood donation activities.
          </p>
        </div>

        <button
          onClick={() => navigate("/donor/dashboard")}
          style={styles.backButton}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Notification Statistics */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <h2>{totalCount}</h2>
          <p>Total Notifications</p>
        </div>

        <div style={styles.statCard}>
          <h2 style={{ color: "#d97706" }}>{unreadCount}</h2>
          <p>Unread Notifications</p>
        </div>

        <div style={styles.statCard}>
          <h2 style={{ color: "#16a34a" }}>{readCount}</h2>
          <p>Read Notifications</p>
        </div>
      </div>

      {/* Notification Actions */}
      <div style={styles.actionHeader}>
        <h2 style={styles.sectionHeading}>Recent Notifications</h2>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={updating}
            style={{
              ...styles.button,
              opacity: updating ? 0.6 : 1,
            }}
          >
            {updating ? "Updating..." : "Mark All as Read"}
          </button>
        )}
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {/* Notification List */}
      {notifications.length === 0 ? (
        <div style={styles.emptyState}>
          <h3>No Notifications</h3>
          <p>You don't have any notifications yet.</p>
        </div>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification._id}
            style={{
              ...styles.notification,
              borderLeft: notification.isRead
                ? "5px solid #16a34a"
                : "5px solid #2563eb",
              backgroundColor: notification.isRead
                ? "#ffffff"
                : "#eef6ff",
            }}
          >
            <div style={styles.notificationContent}>
              <h3 style={styles.notificationTitle}>
                {notification.title}
              </h3>

              <p style={styles.message}>
                {notification.message}
              </p>

              <small style={styles.date}>
                {notification.type} |{" "}
                {new Date(notification.createdAt).toLocaleString()}
              </small>
            </div>

            <div style={styles.notificationAction}>
              {notification.isRead ? (
                <span style={styles.readLabel}>✓ Read</span>
              ) : (
                <>
                  <span style={styles.unreadLabel}>Unread</span>

                  <button
                    onClick={() =>
                      handleMarkAsRead(notification._id)
                    }
                    style={styles.readButton}
                  >
                    Mark as Read
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1100px",
    margin: "30px auto",
    padding: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px",
  },
  heading: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#1f2937",
  },
  subtitle: {
    color: "#6b7280",
    marginTop: "5px",
  },
  backButton: {
    padding: "10px 16px",
    backgroundColor: "#374151",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  statsContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    marginBottom: "30px",
  },
  statCard: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
  },
  actionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "18px",
  },
  sectionHeading: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#1f2937",
  },
  button: {
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  notification: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    padding: "18px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  notificationContent: {
    flex: "1",
    minWidth: "200px",
  },
  notificationTitle: {
    fontSize: "17px",
    fontWeight: "600",
    color: "#1f2937",
  },
  message: {
    margin: "8px 0",
    color: "#4b5563",
  },
  date: {
    color: "#6b7280",
  },
  notificationAction: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  readButton: {
    padding: "8px 12px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  readLabel: {
    color: "#16a34a",
    fontWeight: "600",
  },
  unreadLabel: {
    color: "#2563eb",
    fontWeight: "600",
  },
  emptyState: {
    backgroundColor: "white",
    padding: "35px",
    textAlign: "center",
    borderRadius: "8px",
    color: "#6b7280",
  },
  error: {
    color: "#dc2626",
    backgroundColor: "#fee2e2",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "15px",
  },
};

export default NotificationList;
