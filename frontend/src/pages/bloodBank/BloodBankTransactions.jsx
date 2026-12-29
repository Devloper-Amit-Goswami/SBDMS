import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getInventory } from "../../services/bloodBankInventoryService";
import {
  getInventoryTransactions,
  createInventoryTransaction,
} from "../../services/inventoryTransactionService";

function BloodBankTransactions() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    inventoryId: "",
    quantity: "",
    reason: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [inventoryData, transactionData] = await Promise.all([
        getInventory(token),
        getInventoryTransactions(token),
      ]);

      setInventory(inventoryData.inventory || []);
      setTransactions(transactionData.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      await createInventoryTransaction(token, {
        inventoryId: formData.inventoryId,
        transactionType: "ADJUSTMENT",
        quantity: Number(formData.quantity),
        reason: formData.reason,
      });

      setSuccessMessage("Inventory adjustment recorded successfully!");

      setFormData({
        inventoryId: "",
        quantity: "",
        reason: "",
      });

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">
              Inventory Transactions
            </h1>
            <p className="mt-2 text-gray-600">
              View and record inventory adjustment history.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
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

        {/* Messages */}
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

        {/* Adjustment Form */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-bold text-gray-800">
            Record Inventory Adjustment
          </h2>

          <p className="mb-4 text-sm text-gray-600">
            This form records an adjustment in the transaction history. It does
            not directly change the inventory quantity.
          </p>

          {inventory.length === 0 ? (
            <p className="text-gray-600">
              No inventory records are available. Add blood stock first.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              <div>
                <label className="mb-1 block font-medium text-gray-700">
                  Select Inventory
                </label>

                <select
                  value={formData.inventoryId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      inventoryId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3"
                  required
                >
                  <option value="">Select blood stock</option>

                  {inventory.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.bloodGroup} -{" "}
                      {item.bloodComponent?.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-gray-700">
                  Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      quantity: e.target.value,
                    })
                  }
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-gray-700">
                  Reason
                </label>

                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reason: e.target.value,
                    })
                  }
                  placeholder="Enter adjustment reason"
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50"
                >
                  {submitting ? "Recording..." : "Record Adjustment"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Transaction History */}
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-bold text-gray-800">
            Transaction History
          </h2>

          {loading ? (
            <p className="py-6 text-center text-gray-600">
              Loading transactions...
            </p>
          ) : transactions.length === 0 ? (
            <p className="py-6 text-center text-gray-500">
              No inventory transactions found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-red-700 text-white">
                  <tr>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4">Component</th>
                    <th className="p-4">Transaction Type</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((item) => (
                    <tr key={item._id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-semibold">
                        {item.inventoryId?.bloodGroup || "N/A"}
                      </td>

                      <td className="p-4">
                        {item.inventoryId?.bloodComponent?.replaceAll(
                          "_",
                          " ",
                        ) || "N/A"}
                      </td>

                      <td className="p-4">
                        {{
                          DONATION_IN: "Donation Received",
                          REQUEST_OUT: "Blood Issued",
                          ADJUSTMENT: "Adjustment Record",
                          EXPIRED: "Expired Stock",
                          RESERVED: "Blood Reserved",
                          RELEASED: "Reservation Released",
                        }[item.transactionType] || item.transactionType}
                      </td>

                      <td className="p-4">{item.quantity}</td>

                      <td className="p-4">{item.reason || "N/A"}</td>

                      <td className="p-4">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BloodBankTransactions;
