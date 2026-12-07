
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getInventory } from "../../services/bloodBankInventoryService";

function BloodBankInventory() {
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

  useEffect(() => {
    fetchInventory();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center">
        Loading blood inventory...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">
              Blood Inventory
            </h1>
            <p className="mt-2 text-gray-600">
              View and manage your blood stock.
            </p>
          </div>

          <div className="flex gap-3">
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
                  const available =
                    item.quantity - item.reservedQuantity;

                  return (
                    <tr
                      key={item._id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-4 font-semibold">
                        {item.bloodGroup}
                      </td>

                      <td className="p-4">
                        {item.bloodComponent?.replaceAll("_", " ")}
                      </td>

                      <td className="p-4">
                        {item.quantity}
                      </td>

                      <td className="p-4">
                        {item.reservedQuantity}
                      </td>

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

      </div>
    </div>
  );
}

export default BloodBankInventory;
