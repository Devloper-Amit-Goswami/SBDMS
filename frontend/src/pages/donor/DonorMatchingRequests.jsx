import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  getMatchingBloodRequests,
  respondToBloodRequest,
} from "../../services/donorService";

function DonorMatchingRequests() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submittingId, setSubmittingId] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMatchingBloodRequests(token);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchRequests();
    } else {
      setLoading(false);
      setError("Authentication token not found. Please log in again.");
    }
  }, [token]);

  const handleResponse = async (requestId, responseStatus) => {
    try {
      setSubmittingId(requestId);
      setError("");
      setSuccessMessage("");

      const data = await respondToBloodRequest(
        token,
        requestId,
        responseStatus,
      );

      setSuccessMessage(data.message || "Your response was recorded.");

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request._id === requestId
            ? { ...request, donorResponse: responseStatus }
            : request,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId(null);
    }
  };

  const getUrgencyStyle = (urgency) => {
    switch (urgency) {
      case "EMERGENCY":
        return "bg-red-100 text-red-700";
      case "URGENT":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading matching blood requests...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Matching Blood Requests
            </h1>
            <p className="mt-1 text-gray-600">
              Blood requests matching your blood group.
            </p>
          </div>

          <button
            onClick={() => navigate("/donor/dashboard")}
            className="rounded-md bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 rounded-md bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-md bg-green-100 p-3 text-green-700">
            {successMessage}
          </div>
        )}

        {/* Request List */}
        {requests.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              No Matching Requests Found
            </h2>
            <p className="mt-2 text-gray-500">
              There are currently no active blood requests matching your blood
              group.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-lg bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-lg font-bold text-gray-800">
                    {request.bloodGroup} -{" "}
                    {request.bloodComponent.replaceAll("_", " ")}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getUrgencyStyle(
                      request.urgencyLevel,
                    )}`}
                  >
                    {request.urgencyLevel}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Hospital:</strong>{" "}
                    {request.hospitalId?.hospitalName || "Not available"}
                  </p>

                  <p>
                    <strong>Address:</strong>{" "}
                    {request.hospitalId?.address || "Not available"}
                  </p>

                  <p>
                    <strong>Quantity:</strong> {request.quantity}
                  </p>

                  <p>
                    <strong>Required Date:</strong>{" "}
                    {new Date(request.requiredDate).toLocaleDateString()}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    {request.status.replaceAll("_", " ")}
                  </p>

                  {request.reason && (
                    <p>
                      <strong>Reason:</strong> {request.reason}
                    </p>
                  )}

                  {typeof request.distanceInMeters === "number" && (
                    <p>
                      <strong>Approximate Distance:</strong>{" "}
                      {(request.distanceInMeters / 1000).toFixed(2)} km
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t pt-4">
                  {request.donorResponse ? (
                    <p className="font-semibold text-blue-700">
                      Your Response: {request.donorResponse}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          handleResponse(request._id, "INTERESTED")
                        }
                        disabled={submittingId === request._id}
                        className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {submittingId === request._id
                          ? "Submitting..."
                          : "I'm Interested"}
                      </button>

                      <button
                        onClick={() => handleResponse(request._id, "DECLINED")}
                        disabled={submittingId === request._id}
                        className="rounded-md bg-gray-600 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DonorMatchingRequests;
