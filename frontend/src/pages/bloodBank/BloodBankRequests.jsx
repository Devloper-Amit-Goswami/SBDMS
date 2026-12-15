
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  getBloodBankRequests,
  claimBloodRequest,
} from "../../services/bloodBankRequestService";

import {
  reserveBloodRequest,
  releaseBloodReservation,
  issueBloodReservation,
} from "../../services/bloodBankReservationService";

function BloodBankRequests() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getBloodBankRequests(token);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (action, id) => {
    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      let data;

      if (action === "claim") {
        data = await claimBloodRequest(token, id);
      } else if (action === "reserve") {
        data = await reserveBloodRequest(token, id);
      } else if (action === "release") {
        data = await releaseBloodReservation(token, id);
      } else if (action === "issue") {
        data = await issueBloodReservation(token, id);
      }

      setMessage(data.message || "Operation completed successfully.");
      await fetchRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        Loading blood requests...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">
              Blood Requests
            </h1>
            <p className="mt-2 text-gray-600">
              View and manage blood requests and reservations.
            </p>
          </div>

          <button
            onClick={() => navigate("/blood-bank/dashboard")}
            className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
        </div>

        {message && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {requests.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-semibold text-gray-700">
              No Blood Requests Available
            </h2>
            <p className="mt-2 text-gray-500">
              There are currently no unassigned or assigned requests.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {requests.map((request) => {
              const hospital = request.hospitalId;
              const reservation = request.reservation;

              const isAvailable =
                !request.bloodBankId &&
                request.status === "SUBMITTED";

              const isAssigned =
                Boolean(request.bloodBankId);

              const isProcessing =
                processingId === request._id ||
                processingId === reservation?._id;

              return (
                <div
                  key={request._id}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-red-700">
                      {request.bloodGroup || "Blood Group N/A"}
                    </h2>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                      {request.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-gray-700">
                    <p>
                      <strong>Hospital:</strong>{" "}
                      {hospital?.hospitalName ||
                        hospital?.name ||
                        "Not available"}
                    </p>

                    <p>
                      <strong>Quantity:</strong>{" "}
                      {request.quantity ?? "N/A"}
                    </p>

                    <p>
                      <strong>Blood Component:</strong>{" "}
                      {request.bloodComponent || "N/A"}
                    </p>

                    <p>
                      <strong>Urgency:</strong>{" "}
                      {request.urgencyLevel || "N/A"}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {request.location?.address ||
                        (request.location?.coordinates
                          ? `Longitude: ${request.location.coordinates[0]}, Latitude: ${request.location.coordinates[1]}`
                          : hospital?.address || "Not available")}
                    </p>

                    <p>
                      <strong>Required Date:</strong>{" "}
                      {request.requiredDate
                        ? new Date(request.requiredDate).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>

                  {isAvailable && (
                    <button
                      onClick={() =>
                        handleAction("claim", request._id)
                      }
                      disabled={isProcessing}
                      className="mt-5 w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {isProcessing ? "Claiming..." : "Claim Request"}
                    </button>
                  )}

                  {isAssigned &&
                    ["UNDER_REVIEW", "PROCESSING"].includes(
                      request.status
                    ) && (
                      <button
                        onClick={() =>
                          handleAction("reserve", request._id)
                        }
                        disabled={isProcessing}
                        className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isProcessing
                          ? "Processing..."
                          : "Reserve Blood"}
                      </button>
                    )}

                  {request.status === "MATCHED" &&
                    reservation && (
                      <div className="mt-5 space-y-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                          <p className="font-semibold">
                            Reservation Active
                          </p>
                          <p>
                            Reservation ID: {reservation._id}
                          </p>
                          <p>
                            Allocated batches:{" "}
                            {reservation.allocations?.length || 0}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            handleAction("issue", reservation._id)
                          }
                          disabled={isProcessing}
                          className="w-full rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {isProcessing
                            ? "Processing..."
                            : "Issue Blood"}
                        </button>

                        <button
                          onClick={() =>
                            handleAction("release", reservation._id)
                          }
                          disabled={isProcessing}
                          className="w-full rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700 disabled:opacity-50"
                        >
                          {isProcessing
                            ? "Processing..."
                            : "Release Reservation"}
                        </button>
                      </div>
                    )}

                  {request.status === "MATCHED" &&
                    !reservation && (
                      <p className="mt-5 rounded-lg bg-yellow-50 p-3 text-center text-sm text-yellow-700">
                        Active reservation information is unavailable.
                        Refresh the page or check the backend response.
                      </p>
                    )}

                  {request.status === "FULFILLED" && (
                    <p className="mt-5 rounded-lg bg-green-50 p-3 text-center text-sm font-medium text-green-700">
                      Blood request successfully fulfilled.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default BloodBankRequests;
