import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getInventory,
  addInventory,
} from "../../services/bloodBankInventoryService";

function BloodBankInventory() {
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    bloodGroup: "O+",
    bloodComponent: "WHOLE_BLOOD",
    quantity: "",
    expiryDate: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const { token } = useAuth();

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getInventory(token);
      setInventory(data.inventory || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddInventory = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      await addInventory(token, {
        ...formData,
        quantity: Number(formData.quantity),
      });

      setSuccessMessage("Blood stock added successfully!");

      setFormData({
        bloodGroup: "O+",
        bloodComponent: "WHOLE_BLOOD",
        quantity: "",
        expiryDate: "",
      });

      setShowAddModal(false);

      await fetchInventory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  if (loading) {
    return <div className="p-6 text-center">Loading blood inventory...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">Blood Inventory</h1>
            <p className="mt-2 text-gray-600">
              View and manage your blood stock.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setError("");
                setSuccessMessage("");
                setShowAddModal(true);
              }}
              className="rounded-lg bg-red-700 px-4 py-2 text-white hover:bg-red-800"
            >
              + Add Blood Stock
            </button>
            <button
              onClick={fetchInventory}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Refresh
            </button>

            <button
              onClick={() => navigate("/blood-bank/dashboard")}
              className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {successMessage}
          </div>
        )}

        {inventory.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-semibold text-gray-700">
              No Blood Inventory Found
            </h2>
            <p className="mt-2 text-gray-500">
              No blood stock has been added to your inventory yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-red-700 text-white">
                <tr>
                  <th className="p-4">Blood Group</th>
                  <th className="p-4">Component</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Reserved</th>
                  <th className="p-4">Available</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {inventory.map((item) => {
                  const available = item.quantity - item.reservedQuantity;

                  return (
                    <tr key={item._id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-semibold">{item.bloodGroup}</td>

                      <td className="p-4">
                        {item.bloodComponent?.replaceAll("_", " ")}
                      </td>

                      <td className="p-4">{item.quantity}</td>

                      <td className="p-4">{item.reservedQuantity}</td>

                      <td className="p-4 font-semibold text-green-700">
                        {available}
                      </td>

                      <td className="p-4">
                        {new Date(item.expiryDate).toLocaleDateString()}
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="mb-5 text-2xl font-bold text-red-700">
                Add Blood Stock
              </h2>

              <form onSubmit={handleAddInventory} className="space-y-4">
                {/* Blood Group */}
                <div>
                  <label className="mb-1 block font-medium text-gray-700">
                    Blood Group
                  </label>

                  <select
                    value={formData.bloodGroup}
                    onChange={(e) =>
                      setFormData({ ...formData, bloodGroup: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                    required
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                      (group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                {/* Blood Component */}
                <div>
                  <label className="mb-1 block font-medium text-gray-700">
                    Blood Component
                  </label>

                  <select
                    value={formData.bloodComponent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        bloodComponent: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border p-3"
                    required
                  >
                    <option value="WHOLE_BLOOD">Whole Blood</option>
                    <option value="RED_BLOOD_CELLS">Red Blood Cells</option>
                    <option value="PLASMA">Plasma</option>
                    <option value="PLATELETS">Platelets</option>
                  </select>
                </div>

                {/* Quantity */}
                <div>
                  <label className="mb-1 block font-medium text-gray-700">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({ ...formData, quantity: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="mb-1 block font-medium text-gray-700">
                    Expiry Date
                  </label>

                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.expiryDate}
                    onChange={(e) =>
                      setFormData({ ...formData, expiryDate: e.target.value })
                    }
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50"
                  >
                    {submitting ? "Adding..." : "Add Stock"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BloodBankInventory;
