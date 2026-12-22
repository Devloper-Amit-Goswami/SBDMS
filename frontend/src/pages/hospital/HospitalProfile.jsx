
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  getHospitalProfile,
  createHospitalProfile,
  updateHospitalProfile,
} from "../../services/hospitalService";

function HospitalProfile() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("PENDING");
  const [verificationRemarks, setVerificationRemarks] = useState("");

  const [formData, setFormData] = useState({
    hospitalName: "",
    phone: "",
    address: "",
    nhfrCode: "",
    registrationNumber: "",
    longitude: "",
    latitude: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getHospitalProfile(token);
        const hospital = data.hospital;

        setProfileExists(true);
        setVerificationStatus(hospital.verificationStatus || "PENDING");
        setVerificationRemarks(hospital.verificationRemarks || "");

        setFormData({
          hospitalName: hospital.hospitalName || "",
          phone: hospital.phone || "",
          address: hospital.address || "",
          nhfrCode: hospital.nhfrCode || "",
          registrationNumber: hospital.registrationNumber || "",
          longitude: hospital.location?.coordinates?.[0] ?? "",
          latitude: hospital.location?.coordinates?.[1] ?? "",
        });
      } catch (err) {
        if (err.message === "Hospital profile not found.") {
          setProfileExists(false);
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const profileData = {
        hospitalName: formData.hospitalName.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        nhfrCode: formData.nhfrCode.trim(),
        registrationNumber: formData.registrationNumber.trim(),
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
        data = await updateHospitalProfile(token, profileData);
      } else {
        data = await createHospitalProfile(token, profileData);
        setProfileExists(true);
      }

      setVerificationStatus(
        data.hospital?.verificationStatus || "PENDING"
      );
      setVerificationRemarks(
        data.hospital?.verificationRemarks || ""
      );

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading profile...</div>;
  }

  const statusStyle = {
    APPROVED: "bg-green-100 text-green-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow">

        <h1 className="mb-2 text-3xl font-bold text-red-700">
          Hospital Profile
        </h1>

        <p className="mb-6 text-gray-600">
          Manage your hospital information and registration details.
        </p>

        {profileExists && (
          <div className="mb-6 rounded-lg border p-4">
            <h2 className="mb-3 text-lg font-semibold">
              Verification Information
            </h2>

            <p className="mb-2">
              Status:{" "}
              <span
                className={`rounded px-3 py-1 text-sm font-semibold ${
                  statusStyle[verificationStatus] || statusStyle.PENDING
                }`}
              >
                {verificationStatus}
              </span>
            </p>

            {verificationRemarks && (
              <p className="mt-3 text-sm text-gray-700">
                Admin Remarks: {verificationRemarks}
              </p>
            )}

            {verificationStatus === "PENDING" && (
              <p className="mt-3 text-sm text-gray-600">
                Your registration is awaiting Admin review.
              </p>
            )}
          </div>
        )}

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

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-1 block font-medium">
              Hospital Name *
            </label>
            <input
              type="text"
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter hospital name"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Phone Number
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter hospital address"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              NHFR Code *
            </label>
            <input
              type="text"
              name="nhfrCode"
              value={formData.nhfrCode}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter official NHFR code"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Registration Number *
            </label>
            <input
              type="text"
              name="registrationNumber"
              value={formData.registrationNumber}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
              placeholder="Enter hospital registration number"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter longitude"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Enter latitude"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-red-600 p-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : profileExists
              ? "Update Profile"
              : "Create Profile"}
          </button>

        </form>

        <button
          onClick={() => navigate("/hospital/dashboard")}
          className="mt-4 w-full rounded-lg bg-gray-700 p-3 text-white hover:bg-gray-800"
        >
          Back to Dashboard
        </button>

      </div>
    </div>
  );
}

export default HospitalProfile;
