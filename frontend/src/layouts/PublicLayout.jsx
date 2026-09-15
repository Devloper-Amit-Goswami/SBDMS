import { Link } from "react-router-dom";

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold text-red-600">
            SBDMS
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-gray-700 hover:text-red-600"
            >
              Home
            </Link>

            <Link
              to="/login"
              className="text-gray-700 hover:text-red-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Register
            </Link>
          </div>
        </div>
      </nav>

      {children}

      <footer className="border-t bg-white py-6 text-center text-sm text-gray-500">
        © 2026 Smart Blood Donation Management System
      </footer>
    </div>
  );
}

export default PublicLayout;