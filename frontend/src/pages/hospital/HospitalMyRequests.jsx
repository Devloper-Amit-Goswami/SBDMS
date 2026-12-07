
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getHospitalBloodRequests } from "../../services/bloodRequestService";

function HospitalMyRequests() {
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getHospitalBloodRequests(token);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || "Failed to load blood requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchRequests();
    }
  }, [token]);

  const getStatusStyle = (status) => {
    const styles = {
      SUBMITTED: "bg-blue-100 text-blue-700",
      UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
      PROCESSING: "bg-purple-100 text-purple-700",
      MATCHED: "bg-green-100 text-green-700",
      FULFILLED: "bg-green-200 text-green-800",
      CANCELLED: "bg-gray-200 text-gray-700",
      EXPIRED: "bg-red-100 text-red-700",
      REJECTED: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return <div className="p-6 text-center">Loading blood requests...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Blood Requests</h1>
          <p className="text-gray-600 mt-1">
            View and track your hospital's blood requests.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchRequests}
            className="bg-gray-600 text-white px-4 py-2 rounded"
          >
            Refresh
          </button>

          <Link
            to="/hospital/create-request"
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            Create Request
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </div>
      )}

      {!error && requests.length === 0 ? (
        <div className="bg-gray-100 p-8 rounded-lg text-center">
          <h2 className="text-xl font-semibold mb-2">
            No Blood Requests Found
          </h2>
          <p className="text-gray-600">
            Your hospital has not submitted any blood requests yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {requests.map((request) => (
            <div
              key={request._id}
              className="border rounded-lg shadow-sm p-5 bg-white"
            >
              <div className="flex justify-between items-start gap-3 mb-4">
                <h2 className="text-xl font-bold text-red-600">
                  {request.bloodGroup}
                </h2>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                    request.status
                  )}`}
                >
                  {request.status?.replaceAll("_", " ")}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <p>
                  <strong>Component:</strong>{" "}
                  {request.bloodComponent?.replaceAll("_", " ")}
                </p>

                <p>
                  <strong>Quantity:</strong> {request.quantity} units
                </p>

                <p>
                  <strong>Urgency:</strong> {request.urgencyLevel}
                </p>

                <p>
                  <strong>Required Date:</strong>{" "}
                  {request.requiredDate
                    ? new Date(request.requiredDate).toLocaleDateString()
                    : "Not specified"}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {request.createdAt
                    ? new Date(request.createdAt).toLocaleDateString()
                    : "Not available"}
                </p>

                {request.reason && (
                  <p>
                    <strong>Reason:</strong> {request.reason}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HospitalMyRequests;
