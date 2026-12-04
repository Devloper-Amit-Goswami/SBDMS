import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getDonorProfile,
  createDonorProfile,
  updateDonorProfile,
} from "../../services/donorService";

function DonorProfile() {
  const { token } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    bloodGroup: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    availabilityStatus: "AVAILABLE",
    longitude: "",
    latitude: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getDonorProfile(token);
        const donor = data.donor;

        setProfile(donor);

        setFormData({
          bloodGroup: donor.bloodGroup || "",
          dateOfBirth: donor.dateOfBirth
            ? donor.dateOfBirth.substring(0, 10)
            : "",
          gender: donor.gender || "",
          address: donor.address || "",
          availabilityStatus:
            donor.availabilityStatus || "AVAILABLE",
          longitude: donor.location?.coordinates?.[0] ?? "",
          latitude: donor.location?.coordinates?.[1] ?? "",
        });
      } catch (err) {
        if (err.message !== "Donor profile not found.") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setSaving(true);

    try {
      const profileData = {
        bloodGroup: formData.bloodGroup,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
        availabilityStatus: formData.availabilityStatus,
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

      const data = profile
        ? await updateDonorProfile(token, profileData)
        : await createDonorProfile(token, profileData);

      if (data.donor) {
        setProfile(data.donor);
      }

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-center">Loading donor profile...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-3xl rounded-lg bg-white p-8 shadow-sm">

        <h1 className="mb-2 text-2xl font-bold text-gray-800">
          My Donor Profile
        </h1>

        <p className="mb-6 text-sm text-gray-600">
          Manage your personal and donation information.
        </p>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded bg-green-100 p-3 text-green-700">
            {message}
          </div>
        )}

        {profile?.userId && (
          <div className="mb-6 rounded bg-gray-50 p-4">
            <p><strong>Name:</strong> {profile.userId.name}</p>
            <p><strong>Email:</strong> {profile.userId.email}</p>
            <p><strong>Phone:</strong> {profile.userId.phone || "Not provided"}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-1 block font-medium">Blood Group</label>
            <select
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleChange}
              required
              className="w-full rounded border p-2"
            >
              <option value="">Select blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Date of Birth</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              required
              className="w-full rounded border p-2"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
              className="w-full rounded border p-2"
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your address"
              className="w-full rounded border p-2"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">
              Availability Status
            </label>
            <select
              name="availabilityStatus"
              value={formData.availabilityStatus}
              onChange={handleChange}
              className="w-full rounded border p-2"
            >
              <option value="AVAILABLE">Available</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>

          <div>
            <h2 className="mb-2 font-semibold">Location Coordinates</h2>
            <p className="mb-3 text-sm text-gray-500">
              Optional. Longitude and latitude are used for nearby donor searches.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="number"
                step="any"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Longitude"
                className="rounded border p-2"
              />

              <input
                type="number"
                step="any"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Latitude"
                className="rounded border p-2"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded bg-red-600 px-4 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : profile
                ? "Update Profile"
                : "Create Profile"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default DonorProfile;