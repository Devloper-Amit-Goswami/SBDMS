
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

import {
  getBloodBankProfile,
  createBloodBankProfile,
  updateBloodBankProfile,
} from "../../services/bloodBankService";

function BloodBankProfile() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [verification, setVerification] = useState({
    status: "PENDING",
    remarks: "",
  });

  const [formData, setFormData] = useState({
    bloodBankName: "",
    registrationNumber: "",
    phone: "",
    address: "",
    longitude: "",
    latitude: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getBloodBankProfile(token);
        const profile = data.bloodBank;

        setProfileExists(true);

        setFormData({
          bloodBankName: profile.bloodBankName || "",
          registrationNumber: profile.registrationNumber || "",
          phone: profile.phone || "",
          address: profile.address || "",
          longitude: profile.location?.coordinates?.[0] ?? "",
          latitude: profile.location?.coordinates?.[1] ?? "",
        });

        setVerification({
          status: profile.verificationStatus || "PENDING",
          remarks: profile.verificationRemarks || "",
        });
      } catch (err) {
        if (err.message !== "Blood bank profile not found.") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const profileData = {
        bloodBankName: formData.bloodBankName.trim(),
        registrationNumber: formData.registrationNumber.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      if (
        formData.longitude !== "" &&
        formData.latitude !== ""
      ) {
        profileData.location = {
          type: "Point",
          coordinates: [
            Number(formData.longitude),
            Number(formData.latitude),
          ],
        };
      }

      let data;

      if (profileExists) {
        data = await updateBloodBankProfile(token, profileData);
      } else {
        data = await createBloodBankProfile(token, profileData);
        setProfileExists(true);
      }

      setSuccess(data.message || "Profile saved successfully.");

      // Profile changes require fresh admin verification.
      setVerification({
        status: "PENDING",
        remarks: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const statusColor = {
    PENDING: "bg-yellow-100 text-yellow-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        Loading blood bank profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 shadow-sm">

        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">
            Blood Bank Profile
          </h1>

          <button
            onClick={() => navigate("/blood-bank/dashboard")}
            className="rounded-md bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
          >
            Back
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-md bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-md bg-green-100 p-3 text-green-700">
            {success}
          </p>
        )}

        {profileExists && (
          <div className="mb-6 rounded-md border border-gray-200 p-4">
            <h2 className="mb-3 font-semibold text-gray-800">
              Verification Information
            </h2>

            <p className="mb-2 text-gray-700">
              Status:{" "}
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  statusColor[verification.status] ||
                  statusColor.PENDING
                }`}
              >
                {verification.status}
              </span>
            </p>

            {verification.remarks && (
              <p className="mt-3 text-sm text-gray-700">
                <strong>Admin Remarks:</strong>{" "}
                {verification.remarks}
              </p>
            )}

            {verification.status === "PENDING" && (
              <p className="mt-3 text-sm text-gray-500">
                Your profile is awaiting administrator verification.
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Blood Bank Name *
            </label>

            <input
              type="text"
              name="bloodBankName"
              value={formData.bloodBankName}
              onChange={handleChange}
              required
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter blood bank name"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Registration Number *
            </label>

            <input
              type="text"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              required
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter official registration number"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Phone Number
            </label>

            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Address
            </label>

            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter blood bank address"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Longitude
            </label>

            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter longitude"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Latitude
            </label>

            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 p-3"
              placeholder="Enter latitude"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-md bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : profileExists
                ? "Update Profile"
                : "Create Profile"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default BloodBankProfile;
