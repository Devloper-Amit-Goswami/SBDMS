import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function HospitalDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const dashboardCards = [
    {
      title: "My Profile",
      description: "View and manage hospital information.",
      path: "/hospital/profile",
    },
    {
      title: "Create Blood Request",
      description: "Submit a new request for required blood.",
      path: "/hospital/create-request",
    },
    {
      title: "My Blood Requests",
      description: "View and track your submitted requests.",
      path: "/hospital/requests",
    },
    {
      title: "Notifications",
      description: "View donor responses and important blood request updates.",
      path: "/hospital/notifications",
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-red-700">
              Hospital Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Welcome, {user?.name || "Hospital User"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {dashboardCards.map((card) => (
            <div key={card.title} className="rounded-xl bg-white p-6 shadow">
              <h2 className="mb-3 text-xl font-semibold text-gray-800">
                {card.title}
              </h2>

              <p className="mb-5 text-gray-600">{card.description}</p>

              <button
                onClick={() => navigate(card.path)}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Open
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HospitalDashboard;
