import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API_URL from "../../services/apiConfig";

const ADMIN_URL = `${API_URL}/admin`;

function AdminDashboard() {
  const { user, token, logout } = useAuth();

  const [hospitals, setHospitals] = useState([]);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [donors, setDonors] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch hospitals and blood banks
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [hospitalResponse, bloodBankResponse, donorResponse] =
        await Promise.all([
          fetch(`${ADMIN_URL}/hospitals`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${ADMIN_URL}/blood-banks`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${ADMIN_URL}/donors`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

      const hospitalData = await hospitalResponse.json();
      const bloodBankData = await bloodBankResponse.json();
      const donorData = await donorResponse.json();

      if (!hospitalResponse.ok) {
        throw new Error(hospitalData.message || "Failed to load hospitals.");
      }

      if (!bloodBankResponse.ok) {
        throw new Error(bloodBankData.message || "Failed to load blood banks.");
      }

      if (!donorResponse.ok) {
        throw new Error(donorData.message || "Failed to load donors.");
      }

      setHospitals(
        Array.isArray(hospitalData)
          ? hospitalData
          : hospitalData.hospitals || [],
      );

      setBloodBanks(
        Array.isArray(bloodBankData)
          ? bloodBankData
          : bloodBankData.bloodBanks || [],
      );

      setDonors(Array.isArray(donorData) ? donorData : donorData.donors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Common verification function
  const reviewInstitution = async (type, id, status) => {
    let remarks = "";

    if (status === "REJECTED") {
      remarks = window.prompt("Enter reason for rejection:");

      if (!remarks?.trim()) {
        return;
      }
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${ADMIN_URL}/${type}/${id}/verification`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          verificationStatus: status,
          verificationRemarks: remarks,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Verification failed.");
      }

      const institutionName = type === "hospitals" ? "Hospital" : "Blood Bank";

      setMessage(`${institutionName} ${status.toLowerCase()} successfully.`);

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Activate or deactivate donor account
  const updateDonorStatus = async (donorId, currentStatus) => {
    const action = currentStatus ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this donor account?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${ADMIN_URL}/donors/${donorId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isActive: !currentStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update donor status.");
      }

      setMessage(data.message || "Donor account status updated.");

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const renderStatus = (status) => {
    const currentStatus = status || "PENDING";

    const color =
      currentStatus === "APPROVED"
        ? "bg-green-100 text-green-700"
        : currentStatus === "REJECTED"
          ? "bg-red-100 text-red-700"
          : "bg-yellow-100 text-yellow-800";

    return (
      <span className={`rounded px-3 py-1 text-sm font-semibold ${color}`}>
        {currentStatus}
      </span>
    );
  };

  const renderActions = (institution, type) => {
    const currentStatus = institution.verificationStatus || "PENDING";

    if (type === "blood-banks" && currentStatus !== "PENDING") {
      return (
        <div className="flex flex-wrap gap-2">
          {renderStatus(currentStatus)}

          {currentStatus === "REJECTED" && (
            <button
              onClick={() =>
                reviewInstitution(type, institution._id, "APPROVED")
              }
              className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
            >
              Approve
            </button>
          )}

          <button
            onClick={() => {
              const confirmed = window.confirm(
                `Set ${institution.bloodBankName} back to PENDING?`,
              );

              if (confirmed) {
                reviewInstitution(type, institution._id, "PENDING");
              }
            }}
            className="rounded bg-yellow-600 px-3 py-1 text-white hover:bg-yellow-700"
          >
            Set Pending
          </button>
        </div>
      );
    }

    if (currentStatus !== "PENDING") {
      return renderStatus(currentStatus);
    }

    return (
      <div className="flex gap-2">
        <button
          onClick={() => reviewInstitution(type, institution._id, "APPROVED")}
          className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
        >
          Approve
        </button>

        <button
          onClick={() => reviewInstitution(type, institution._id, "REJECTED")}
          className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
        >
          Reject
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Welcome, {user?.name || "Administrator"}
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Dashboard Statistics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Total Hospitals</p>
            <h2 className="mt-2 text-3xl font-bold">{hospitals.length}</h2>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Pending Hospitals</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {
                hospitals.filter(
                  (item) =>
                    (item.verificationStatus || "PENDING") === "PENDING",
                ).length
              }
            </h2>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Total Blood Banks</p>
            <h2 className="mt-2 text-3xl font-bold">{bloodBanks.length}</h2>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Pending Blood Banks</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-600">
              {
                bloodBanks.filter(
                  (item) =>
                    (item.verificationStatus || "PENDING") === "PENDING",
                ).length
              }
            </h2>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Total Donors</p>
            <h2 className="mt-2 text-3xl font-bold">{donors.length}</h2>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-gray-500">Active Donors</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {donors.filter((donor) => donor.userId?.isActive === true).length}
            </h2>
          </div>
        </div>

        {message && (
          <p className="mb-4 rounded-md bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-md bg-red-100 p-3 text-red-700">{error}</p>
        )}

        {loading ? (
          <p className="rounded-lg bg-white p-6">Loading admin dashboard...</p>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            {/* Hospital Verification */}
            <div className="mb-8 min-w-0 rounded-lg bg-white p-4 shadow">
              <h2 className="mb-4 text-lg font-semibold">
                Hospital Verification Management
              </h2>

              {hospitals.length === 0 ? (
                <p className="text-gray-500">No hospitals found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2">Hospital</th>
                        <th className="p-2">Email</th>
                        <th className="p-2">NHFR Code</th>
                        <th className="p-2">Registration No.</th>
                        <th className="p-2">Status</th>
                        <th className="p-2">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {hospitals.map((hospital) => (
                        <tr key={hospital._id} className="border-b">
                          <td className="p-2">{hospital.hospitalName}</td>

                          <td className="p-2">
                            {hospital.userId?.email || "N/A"}
                          </td>

                          <td className="p-2">
                            {hospital.nhfrCode || "Not provided"}
                          </td>

                          <td className="p-2">
                            {hospital.registrationNumber || "Not provided"}
                          </td>

                          <td className="p-2">
                            {renderStatus(hospital.verificationStatus)}
                          </td>

                          <td className="p-2">
                            {renderActions(hospital, "hospitals")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Donor Management */}
            <div className="mb-8 min-w-0 rounded-lg bg-white p-4 shadow">
              <h2 className="mb-4 text-lg font-semibold">Donor Management</h2>

              {donors.length === 0 ? (
                <p className="text-gray-500">No donors found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2">Donor Name</th>
                        <th className="p-2">Email</th>
                        <th className="p-2">Phone</th>
                        <th className="p-2">Blood Group</th>
                        <th className="p-2">Availability</th>
                        <th className="p-2">Account Status</th>
                        <th className="p-2">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {donors.map((donor) => {
                        const isActive = donor.userId?.isActive === true;

                        return (
                          <tr key={donor._id} className="border-b">
                            <td className="p-2">
                              {donor.userId?.name || "N/A"}
                            </td>

                            <td className="p-2">
                              {donor.userId?.email || "N/A"}
                            </td>

                            <td className="p-2">
                              {donor.userId?.phone || "N/A"}
                            </td>

                            <td className="p-3 font-semibold">
                              {donor.bloodGroup}
                            </td>

                            <td className="p-2">
                              {donor.availabilityStatus || "N/A"}
                            </td>

                            <td className="p-2">
                              <span
                                className={`rounded px-3 py-1 text-sm font-semibold ${
                                  isActive
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {isActive ? "ACTIVE" : "INACTIVE"}
                              </span>
                            </td>

                            <td className="p-2">
                              <button
                                onClick={() =>
                                  updateDonorStatus(donor._id, isActive)
                                }
                                className={`rounded px-3 py-1 text-white ${
                                  isActive
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-green-600 hover:bg-green-700"
                                }`}
                              >
                                {isActive ? "Deactivate" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Blood Bank Verification */}
            <div className="min-w-0 rounded-lg bg-white p-4 shadow">
              <h2 className="mb-4 text-lg font-semibold">
                Blood Bank Verification Management
              </h2>

              {bloodBanks.length === 0 ? (
                <p className="text-gray-500">No blood banks found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-2">Blood Bank</th>
                        <th className="p-2">Email</th>
                        <th className="p-2">Registration No.</th>
                        <th className="p-2">Status</th>
                        <th className="p-2">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bloodBanks.map((bank) => (
                        <tr key={bank._id} className="border-b">
                          <td className="p-2">{bank.bloodBankName}</td>

                          <td className="p-2">{bank.userId?.email || "N/A"}</td>

                          <td className="p-2">
                            {bank.registrationNumber || "Not provided"}
                          </td>

                          <td className="p-2">
                            {renderStatus(bank.verificationStatus)}
                          </td>

                          <td className="p-2">
                            {renderActions(bank, "blood-banks")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
