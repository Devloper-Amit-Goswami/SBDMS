import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  createBloodRequest,
  createEmergencyBloodRequest,
} from "../../services/bloodRequestService";

function HospitalCreateRequest() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    bloodGroup: "",
    bloodComponent: "WHOLE_BLOOD",
    quantity: 1,
    urgencyLevel: "NORMAL",
    reason: "",
    requiredDate: "",
    longitude: "",
    latitude: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      formData.urgencyLevel === "EMERGENCY" &&
      (!formData.reason.trim() ||
        formData.longitude === "" ||
        formData.latitude === "")
    ) {
      setError(
        "Emergency requests require a reason, longitude and latitude."
      );
      return;
    }

    const hasLongitude = formData.longitude !== "";
    const hasLatitude = formData.latitude !== "";

    if (hasLongitude !== hasLatitude) {
      setError("Please enter both longitude and latitude.");
      return;
    }

    const requestData = {
      bloodGroup: formData.bloodGroup,
      bloodComponent: formData.bloodComponent,
      quantity: Number(formData.quantity),
      urgencyLevel: formData.urgencyLevel,
      requiredDate: formData.requiredDate,
    };

    if (formData.reason.trim()) {
      requestData.reason = formData.reason.trim();
    }

    if (hasLongitude && hasLatitude) {
      requestData.location = {
        type: "Point",
        coordinates: [
          Number(formData.longitude),
          Number(formData.latitude),
        ],
      };
    }

    try {
      setLoading(true);

      const result =
        formData.urgencyLevel === "EMERGENCY"
          ? await createEmergencyBloodRequest(token, requestData)
          : await createBloodRequest(token, requestData);

      setMessage(
        result.message || "Blood request created successfully."
      );

      setFormData({
        bloodGroup: "",
        bloodComponent: "WHOLE_BLOOD",
        quantity: 1,
        urgencyLevel: "NORMAL",
        reason: "",
        requiredDate: "",
        longitude: "",
        latitude: "",
      });
    } catch (err) {
      setError(err.message || "Failed to create blood request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Create Blood Request
        </h1>

        <Link
          to="/hospital/dashboard"
          className="bg-gray-600 text-white px-4 py-2 rounded"
        >
          Back to Dashboard
        </Link>
      </div>

      {message && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-4"
      >
        <div>
          <label className="block font-medium mb-1">
            Blood Group
          </label>
          <select
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          >
            <option value="">Select Blood Group</option>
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
          <label className="block font-medium mb-1">
            Blood Component
          </label>
          <select
            name="bloodComponent"
            value={formData.bloodComponent}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          >
            <option value="WHOLE_BLOOD">Whole Blood</option>
            <option value="RED_BLOOD_CELLS">Red Blood Cells</option>
            <option value="PLASMA">Plasma</option>
            <option value="PLATELETS">Platelets</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">
            Quantity (Units)
          </label>
          <input
            type="number"
            name="quantity"
            min="1"
            step="1"
            value={formData.quantity}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Urgency Level
          </label>
          <select
            name="urgencyLevel"
            value={formData.urgencyLevel}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="NORMAL">Normal</option>
            <option value="URGENT">Urgent</option>
            <option value="EMERGENCY">Emergency</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1">
            Required Date
          </label>
          <input
            type="date"
            name="requiredDate"
            value={formData.requiredDate}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Reason {formData.urgencyLevel === "EMERGENCY" && "(Required)"}
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            rows="3"
            placeholder="Enter the reason for the request"
            required={formData.urgencyLevel === "EMERGENCY"}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <h2 className="font-semibold mb-2">
            Location Coordinates
          </h2>
          <p className="text-sm text-gray-600 mb-3">
            Enter the hospital's coordinates. Both fields are required
            for emergency requests.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">
                Longitude
              </label>
              <input
                type="number"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                min="-180"
                max="180"
                step="any"
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">
                Latitude
              </label>
              <input
                type="number"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                min="-90"
                max="90"
                step="any"
                className="w-full border p-2 rounded"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 text-white py-3 rounded hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit Blood Request"}
        </button>
      </form>
    </div>
  );
}

export default HospitalCreateRequest;