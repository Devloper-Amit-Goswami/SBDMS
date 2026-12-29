import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DonorDashboard from "./pages/donor/DonorDashboard";
import DonorProfile from "./pages/donor/DonorProfile";
import NotificationList from "./pages/donor/NotificationList";
import DonationHistory from "./pages/donor/DonationHistory";
import BloodBankProfile from "./pages/bloodBank/BloodBankProfile";
import BloodBankDashboard from "./pages/bloodBank/BloodBankDashboard";
import BloodBankRequests from "./pages/bloodBank/BloodBankRequests";
import HospitalProfile from "./pages/hospital/HospitalProfile";
import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import HospitalCreateRequest from "./pages/hospital/HospitalCreateRequest";
import HospitalMyRequests from "./pages/hospital/HospitalMyRequests";
import BloodBankInventory from "./pages/bloodBank/BloodBankInventory";
import BloodBankTransactions from "./pages/bloodBank/BloodBankTransactions";
import DonorMatchingRequests from "./pages/donor/DonorMatchingRequests";
import HospitalNotificationList from "./pages/hospital/HospitalNotificationList";
import BloodBankNotificationList from "./pages/bloodBank/BloodBankNotificationList";
import AdminDashboard from "./pages/admin/AdminDashboard";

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

        <Route
          path="/blood-bank/profile"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blood-bank/dashboard"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blood-bank/requests"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/profile"
          element={
            <ProtectedRoute allowedRoles={["HOSPITAL"]}>
              <HospitalProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/dashboard"
          element={
            <ProtectedRoute allowedRoles={["HOSPITAL"]}>
              <HospitalDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/create-request"
          element={
            <ProtectedRoute allowedRoles={["HOSPITAL"]}>
              <HospitalCreateRequest />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/requests"
          element={
            <ProtectedRoute allowedRoles={["HOSPITAL"]}>
              <HospitalMyRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blood-bank/inventory"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankInventory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blood-bank/transactions"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankTransactions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/matching-requests"
          element={
            <ProtectedRoute allowedRoles={["DONOR"]}>
              <DonorMatchingRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital/notifications"
          element={
            <ProtectedRoute allowedRoles={["HOSPITAL"]}>
              <HospitalNotificationList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/blood-bank/notifications"
          element={
            <ProtectedRoute allowedRoles={["BLOOD_BANK"]}>
              <BloodBankNotificationList />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
