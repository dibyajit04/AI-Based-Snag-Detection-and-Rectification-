import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../context/AuthContext";

import Dashboard from "../pages/Dashboard";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import AdminPanel from "../pages/AdminPanel";
import UserManagement from "../pages/UserManagement";
import PasswordResetRequests from "../pages/PasswordResetRequests";
import RolePermissions from "../pages/RolePermissions";
import ChangePassword from "../pages/ChangePassword";
import Settings from "../pages/Settings";
import ReferenceData from "../pages/ReferenceData";

function LoginRoute() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return null;

  if (isAuthenticated) {
    if (user.must_change_password) {
      return <Navigate to="/change-password" replace />;
    }

    return (
      <Navigate
        to={user.role_id === 1 ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return <Login />;
}

function AppPage({ children, pageTitle, adminOnly = false }) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <MainLayout pageTitle={pageTitle}>
        {children}
      </MainLayout>
    </ProtectedRoute>
  );
}

function ComingSoon({ title }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      <p className="text-sm text-gray-500 mt-2">
        This page is under development.
      </p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LoginRoute />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Password change */}
      <Route
        path="/change-password"
        element={
          <AppPage pageTitle="Change Password">
            <ChangePassword />
          </AppPage>
        }
      />

      {/* Main application pages */}
      <Route
        path="/dashboard"
        element={
          <AppPage pageTitle="Dashboard">
            <Dashboard />
          </AppPage>
        }
      />

      <Route
        path="/devices"
        element={
          <AppPage pageTitle="All Devices">
            <ComingSoon title="All Devices" />
          </AppPage>
        }
      />

      <Route
        path="/monitoring"
        element={
          <AppPage pageTitle="Live Monitoring">
            <ComingSoon title="Live Monitoring" />
          </AppPage>
        }
      />

      <Route
        path="/faults"
        element={
          <AppPage pageTitle="Fault Detection">
            <ComingSoon title="Fault Detection" />
          </AppPage>
        }
      />

      {/* Sensor Data - Available to Admin and Users */}
      <Route
        path="/sensor-data/reference-data"
        element={
          <AppPage pageTitle="Reference Data">
            <ReferenceData />
          </AppPage>
        }
      />

      <Route
        path="/analytics"
        element={
          <AppPage pageTitle="Analytics">
            <ComingSoon title="Analytics" />
          </AppPage>
        }
      />

      <Route
        path="/history"
        element={
          <AppPage pageTitle="Historical Data">
            <ComingSoon title="Historical Data" />
          </AppPage>
        }
      />

      <Route
        path="/reports"
        element={
          <AppPage pageTitle="Reports">
            <ComingSoon title="Reports" />
          </AppPage>
        }
      />

      {/* Settings - Available to Admin and Users */}
      <Route
        path="/settings"
        element={
          <AppPage pageTitle="Settings">
            <Settings />
          </AppPage>
        }
      />

      {/* Admin-only pages */}
      <Route
        path="/admin"
        element={
          <AppPage pageTitle="Admin Panel" adminOnly>
            <AdminPanel />
          </AppPage>
        }
      />

      <Route
        path="/users"
        element={
          <AppPage pageTitle="User Management" adminOnly>
            <UserManagement />
          </AppPage>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AppPage pageTitle="User Management" adminOnly>
            <UserManagement />
          </AppPage>
        }
      />

      <Route
        path="/admin/password-requests"
        element={
          <AppPage pageTitle="Password Reset Requests" adminOnly>
            <PasswordResetRequests />
          </AppPage>
        }
      />

      <Route
        path="/admin/permissions"
        element={
          <AppPage pageTitle="Role Permissions" adminOnly>
            <RolePermissions />
          </AppPage>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
