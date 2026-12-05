import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DonorDashboard from "./pages/donor/DonorDashboard";
import DonorProfile from "./pages/donor/DonorProfile";
import NotificationList from "./pages/donor/NotificationList";
import DonationHistory from "./pages/donor/DonationHistory";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />

        <Route
          path="/login"
          element={
            <PublicLayout>
              <Login />
            </PublicLayout>
          }
        />

        <Route
          path="/register"
          element={
            <PublicLayout>
              <Register />
            </PublicLayout>
          }
        />

        {/* Protected Donor Dashboard */}
        <Route
          path="/donor/dashboard"
          element={
            <ProtectedRoute allowedRoles={["DONOR"]}>
              <DonorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/profile"
          element={
            <ProtectedRoute allowedRoles={["DONOR"]}>
              <DonorProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/notifications"
          element={
            <ProtectedRoute allowedRoles={["DONOR"]}>
              <NotificationList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/donations"
          element={
            <ProtectedRoute allowedRoles={["DONOR"]}>
              <DonationHistory />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
