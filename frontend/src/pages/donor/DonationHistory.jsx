
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getMyDonationHistory } from "../../services/donationService";

function DonationHistory() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDonationHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyDonationHistory(token);
        setDonations(data.donations || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDonationHistory();
  }, [token]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              My Donation History
            </h1>
            <p className="mt-2 text-gray-600">
              View your previous blood donations.
            </p>
          </div>

          <button
            onClick={() => navigate("/donor/dashboard")}
            className="rounded-md bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
        </div>

        {loading && <p>Loading donation history...</p>}

        {error && (
          <p className="rounded-md bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {!loading && !error && donations.length === 0 && (
          <div className="rounded-lg bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-700">
              No Donations Found
            </h2>
            <p className="mt-2 text-gray-500">
              Your donation history will appear here after a blood bank
              records your donation.
            </p>
          </div>
        )}

        {!loading && donations.length > 0 && (
          <div className="space-y-4">
            {donations.map((donation) => (
              <div
                key={donation._id}
                className="rounded-lg bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {donation.donationType || "Blood Donation"}
                  </h2>

                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                    {donation.status || "Not available"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">

                  <div>
                    <p className="text-gray-500">Donation Date</p>
                    <p className="font-medium text-gray-800">
                      {formatDate(donation.donationDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Quantity</p>
                    <p className="font-medium text-gray-800">
                      {donation.quantity ?? "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Expiry Date</p>
                    <p className="font-medium text-gray-800">
                      {formatDate(donation.expiryDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Blood Bank</p>
                    <p className="font-medium text-gray-800">
                      {donation.bloodBankId?.bloodBankName ||
                        "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Blood Bank Phone</p>
                    <p className="font-medium text-gray-800">
                      {donation.bloodBankId?.phone || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Blood Bank Address</p>
                    <p className="font-medium text-gray-800">
                      {donation.bloodBankId?.address || "Not available"}
                    </p>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default DonationHistory;
