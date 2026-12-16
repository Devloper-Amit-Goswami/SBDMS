import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

function DonorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Donor Dashboard
            </h1>
            <p className="mt-2 text-gray-600">
              Welcome, {user?.name}!
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-md bg-red-600 px-5 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">

          {/* Profile Card */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              My Profile
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              View and update your donor information.
            </p>
            <button
              onClick={() => navigate("/donor/profile")}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              Manage Profile
            </button>
          </div>

          {/* Matching Requests Card */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              Matching Blood Requests
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Find blood requests matching your blood group and respond to them.
            </p>
            <button
              onClick={() => navigate("/donor/matching-requests")}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              View Requests
            </button>
          </div>

          {/* Donations Card */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              My Donations
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              View your blood donation history.
            </p>
            <button
              onClick={() => navigate("/donor/donations")}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              View Donations
            </button>
          </div>

          {/* Notifications Card */}
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700">
              Notifications
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              View updates about your donations and account.
            </p>
            <button
              onClick={() => navigate("/donor/notifications")}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
              View Notifications
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default DonorDashboard;