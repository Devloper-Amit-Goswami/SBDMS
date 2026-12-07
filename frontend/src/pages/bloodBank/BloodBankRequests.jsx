import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getBloodBankRequests,
  claimBloodRequest,
} from "../../services/bloodBankRequestService";

function BloodBankRequests() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [claimingId, setClaimingId] = useState(null);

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

  const handleClaim = async (requestId) => {
    try {
      setClaimingId(requestId);
      setError("");
      setMessage("");

      const data = await claimBloodRequest(token, requestId);

      setMessage(data.message);
      await fetchRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setClaimingId(null);
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading blood requests...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">Blood Requests</h1>
            <p className="mt-2 text-gray-600">
              View and manage available blood requests.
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

              const isAvailable =
                !request.bloodBankId && request.status === "SUBMITTED";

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
                      <strong>Quantity:</strong> {request.quantity ?? "N/A"}
                    </p>

                    <p>
                      <strong>Urgency:</strong> {request.urgencyLevel || "N/A"}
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

                  {isAvailable ? (
                    <button
                      onClick={() => handleClaim(request._id)}
                      disabled={claimingId === request._id}
                      className="mt-5 w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {claimingId === request._id
                        ? "Claiming..."
                        : "Claim Request"}
                    </button>
                  ) : (
                    <p className="mt-5 rounded-lg bg-blue-50 p-3 text-center text-sm text-blue-700">
                      This request is assigned to your blood bank.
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
