import { useEffect, useState } from "react";
import {
  UserRound,
  Palette,
  ShieldCheck,
  Monitor,
  Sun,
  Moon,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Server,
  Database,
  RefreshCw,
  Info,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { apiRequest } from "../services/api";

const PRESET_COLORS = [
  { name: "Blue", value: "#2563eb" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Purple", value: "#9333ea" },
  { name: "Pink", value: "#db2777" },
  { name: "Red", value: "#dc2626" },
  { name: "Orange", value: "#ea580c" },
  { name: "Green", value: "#16a34a" },
  { name: "Teal", value: "#0d9488" },
];

const getRoleName = (user) => {
  if (user?.role?.name) return user.role.name;
  if (user?.role_name) return user.role_name;
  if (user?.role_id === 1) return "Admin";
  return "User";
};

const getInitials = (user) => {
  const name = user?.full_name || user?.username || user?.email || "User";

  return name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

function SettingsSection({ icon: Icon, title, description, children }) {
  return (
    <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-start gap-3 p-5 border-b border-gray-100">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{
            backgroundColor: "var(--app-accent-soft)",
            color: "var(--app-accent)",
          }}
        >
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          <p className="text-sm text-gray-500 mt-1">{description}</p>
        </div>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

export default function Settings() {
  const { user, refreshUser } = useAuth();

  const { theme, accent, setTheme, setAccentColor } = useTheme();

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordMessageType, setPasswordMessageType] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [backendStatus, setBackendStatus] = useState("checking");
  const [lastChecked, setLastChecked] = useState(null);

  const [hexInput, setHexInput] = useState(accent);

  // Username editing.
  const [usernameDraft, setUsernameDraft] = useState(user?.username || "");
  const [usernameLoading, setUsernameLoading] = useState(false);
  const [usernameMessage, setUsernameMessage] = useState("");
  const [usernameMessageType, setUsernameMessageType] = useState("");
  const [showUsernameSuccess, setShowUsernameSuccess] = useState(false);

  useEffect(() => {
    setUsernameDraft(user?.username || "");
  }, [user?.username]);

  const handleUsernameUpdate = async (e) => {
    e.preventDefault();

    const cleanedUsername = usernameDraft.trim().toLowerCase();

    setUsernameMessage("");
    setUsernameMessageType("");

    if (cleanedUsername.length < 3) {
      setUsernameMessage("Username must contain at least 3 characters.");
      setUsernameMessageType("error");
      return;
    }

    if (cleanedUsername.length > 100) {
      setUsernameMessage("Username cannot exceed 100 characters.");
      setUsernameMessageType("error");
      return;
    }

    if (cleanedUsername === user?.username) {
      setUsernameMessage("This is already your current username.");
      setUsernameMessageType("error");
      return;
    }

    try {
      setUsernameLoading(true);

      const response = await apiRequest("/auth/update-username", {
        method: "PUT",
        body: JSON.stringify({ username: cleanedUsername }),
      });

      await refreshUser();
      setUsernameDraft(response?.username || cleanedUsername);
      setUsernameMessage("");
      setShowUsernameSuccess(true);
    } catch (error) {
      setUsernameMessage(error.message || "Unable to update username.");
      setUsernameMessageType("error");
    } finally {
      setUsernameLoading(false);
    }
  };

  useEffect(() => {
    setHexInput(accent);
  }, [accent]);

  // Check backend availability.
  const checkBackend = async () => {
    setBackendStatus("checking");

    try {
      await apiRequest("/health");
      setBackendStatus("online");
    } catch (error) {
      setBackendStatus("offline");
    } finally {
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  // Change password.
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordMessageType("");

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage("Please fill in all password fields.");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage("New password must contain at least 8 characters.");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage("New password and confirmation do not match.");
      setPasswordMessageType("error");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordMessage(
        "New password must be different from the current password."
      );
      setPasswordMessageType("error");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      await refreshUser();

      setPasswordMessage(
        response?.message || "Password changed successfully."
      );
      setPasswordMessageType("success");

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordMessage(error.message || "Unable to change password.");
      setPasswordMessageType("error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const passwordFields = [
    {
      name: "currentPassword",
      label: "Current Password",
      key: "current",
    },
    {
      name: "newPassword",
      label: "New Password",
      key: "new",
    },
    {
      name: "confirmPassword",
      label: "Confirm New Password",
      key: "confirm",
    },
  ];

  const inputClass =
    "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500";

  const displayName =
    user?.full_name || user?.username || user?.email || "User";

  const roleName = getRoleName(user);

  const hex = accent.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const accentSoft = `rgba(${r}, ${g}, ${b}, 0.10)`;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your profile, appearance, security and system information.
        </p>
      </div>

      {/* 1. My Profile */}
      <SettingsSection
        icon={UserRound}
        title="My Profile"
        description="View your account information and update your username."
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold"
            style={{ backgroundColor: accent }}
          >
            {getInitials(user)}
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              {displayName}
            </h3>

            <p className="text-sm text-gray-500">
              {user?.email || "Email not available"}
            </p>

            <span
              className="inline-flex items-center mt-2 px-3 py-1 rounded-full text-xs font-medium"
              style={{ color: accent, backgroundColor: accentSoft }}
            >
              {roleName}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Username
            </label>

            <form onSubmit={handleUsernameUpdate} className="space-y-3">
              <input
                className={inputClass}
                value={usernameDraft}
                onChange={(e) => {
                  setUsernameDraft(e.target.value);
                  setUsernameMessage("");
                }}
                placeholder="Enter username"
                minLength={3}
                maxLength={100}
                autoComplete="username"
                required
              />

              <button
                type="submit"
                disabled={
                  usernameLoading ||
                  !usernameDraft.trim() ||
                  usernameDraft.trim().toLowerCase() === user?.username
                }
                className="px-5 py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: accent }}
              >
                {usernameLoading ? "Updating..." : "Update Username"}
              </button>

              {usernameMessage && (
                <div
                  className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                    usernameMessageType === "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {usernameMessageType === "success" ? (
                    <CheckCircle2 size={18} className="shrink-0" />
                  ) : (
                    <AlertCircle size={18} className="shrink-0" />
                  )}
                  <span>{usernameMessage}</span>
                </div>
              )}
            </form>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Email Address
            </label>

            <input
              className={`${inputClass} bg-gray-50`}
              value={user?.email || "Not available"}
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Account Role
            </label>

            <input
              className={`${inputClass} bg-gray-50`}
              value={roleName}
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Account Status
            </label>

            <input
              className={`${inputClass} bg-gray-50`}
              value={user?.status || "Active"}
              readOnly
            />
          </div>
        </div>

      </SettingsSection>

      {/* 2. Display Preferences */}
      <SettingsSection
        icon={Palette}
        title="Display Preferences"
        description="Customize the application appearance and primary accent color."
      >
        {/* Theme Selection */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">
            Application Theme
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition ${
                theme === "light"
                  ? "bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              style={
                theme === "light"
                  ? { borderColor: accent }
                  : {}
              }
            >
              <div className="w-11 h-11 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-amber-500">
                <Sun size={22} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Light Mode
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Bright appearance
                </p>
              </div>

              {theme === "light" && (
                <Check size={19} style={{ color: accent }} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition ${
                theme === "dark"
                  ? "bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              style={
                theme === "dark"
                  ? { borderColor: accent }
                  : {}
              }
            >
              <div className="w-11 h-11 rounded-lg bg-gray-800 flex items-center justify-center text-yellow-300">
                <Moon size={22} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Dark Mode
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Dark appearance
                </p>
              </div>

              {theme === "dark" && (
                <Check size={19} style={{ color: accent }} />
              )}
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 my-6" />

        {/* Accent Color */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-1">
            Primary Accent Color
          </h3>

          <p className="text-sm text-gray-500 mb-4">
            Choose a color for buttons, active navigation items, icons and
            highlights.
          </p>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {PRESET_COLORS.map((color) => (
              <button
                type="button"
                key={color.value}
                onClick={() => setAccentColor(color.value)}
                className="flex flex-col items-center gap-2"
                title={color.name}
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition ${
                    accent.toLowerCase() === color.value.toLowerCase()
                      ? "border-gray-800 scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: color.value }}
                >
                  {accent.toLowerCase() === color.value.toLowerCase() && (
                    <Check size={19} className="text-white" />
                  )}
                </span>

                <span className="text-xs text-gray-500">
                  {color.name}
                </span>
              </button>
            ))}
          </div>

          {/* Custom Color */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Custom Color
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-12 h-12 cursor-pointer rounded-lg border border-gray-200 p-1"
                aria-label="Choose custom accent color"
              />

              <div>
                <p className="text-xs text-gray-500 mb-1">
                  HEX Color Code
                </p>

                <input
                  type="text"
                  value={hexInput}
                  maxLength={7}
                  onChange={(e) => {
                    const value = e.target.value;
                    setHexInput(value);

                    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                      setAccentColor(value);
                    }
                  }}
                  onBlur={() => setHexInput(accent)}
                  className="w-32 px-3 py-2 border border-gray-200 rounded-lg text-sm uppercase"
                />
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">
                  RGB Preview
                </p>

                <p className="text-sm text-gray-700 font-medium">
                  RGB({r}, {g}, {b})
                </p>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="mt-6 p-4 border border-gray-200 rounded-xl">
            <p className="text-sm font-semibold text-gray-700 mb-3">
              Live Preview
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: accent }}
              >
                Sample Button
              </button>

              <span
                className="px-3 py-2 rounded-lg text-sm font-medium"
                style={{
                  color: accent,
                  backgroundColor: accentSoft,
                }}
              >
                Active Item
              </span>

              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{
                  color: accent,
                  backgroundColor: accentSoft,
                }}
              >
                <ShieldCheck size={21} />
              </div>
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* 3. Security Settings */}
      <SettingsSection
        icon={ShieldCheck}
        title="Security Settings"
        description="Update your password and maintain account security."
      >
        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg mb-5">
          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
            <LockKeyhole size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Change Account Password
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Use your current password to set a new password.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          {passwordFields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
              </label>

              <div className="relative">
                <input
                  type={showPasswords[field.key] ? "text" : "password"}
                  value={passwordData[field.name]}
                  onChange={(e) => {
                    setPasswordData((previous) => ({
                      ...previous,
                      [field.name]: e.target.value,
                    }));

                    setPasswordMessage("");
                  }}
                  className={`${inputClass} pr-11`}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  autoComplete="off"
                />

                <button
                  type="button"
                  onClick={() => togglePasswordVisibility(field.key)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Toggle password visibility"
                >
                  {showPasswords[field.key] ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          ))}

          <p className="text-xs text-gray-500">
            Your new password must contain at least 8 characters.
          </p>

          {passwordMessage && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                passwordMessageType === "success"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {passwordMessageType === "success" ? (
                <CheckCircle2 size={18} className="shrink-0" />
              ) : (
                <AlertCircle size={18} className="shrink-0" />
              )}

              {passwordMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="px-5 py-2.5 rounded-lg text-white text-sm font-medium disabled:opacity-60"
            style={{ backgroundColor: accent }}
          >
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="border-t border-gray-100 mt-6 pt-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-2">
            Account Security
          </h3>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <ShieldCheck size={17} className="text-green-600" />
            Your account uses authenticated sessions.
          </div>
        </div>
      </SettingsSection>

      {/* 4. System Information */}
      <SettingsSection
        icon={Monitor}
        title="System Information"
        description="View application details and check local backend connectivity."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Monitor size={18} className="text-gray-500" />
              <p className="text-sm font-semibold text-gray-700">
                Application
              </p>
            </div>

            <p className="text-sm text-gray-800 font-medium">
              AI Fault Detection & Equipment Monitoring System
            </p>

            <p className="text-xs text-gray-500 mt-2">
              Development build
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Server size={18} className="text-gray-500" />
              <p className="text-sm font-semibold text-gray-700">
                Backend Server
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  backendStatus === "online"
                    ? "bg-green-500"
                    : backendStatus === "offline"
                    ? "bg-red-500"
                    : "bg-yellow-500"
                }`}
              />

              <p className="text-sm font-medium text-gray-800">
                {backendStatus === "online"
                  ? "Connected"
                  : backendStatus === "offline"
                  ? "Not Connected"
                  : "Checking..."}
              </p>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Local API: http://localhost:8000
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Database size={18} className="text-gray-500" />
              <p className="text-sm font-semibold text-gray-700">
                Database
              </p>
            </div>

            <p className="text-sm text-gray-800 font-medium">
              PostgreSQL
            </p>

            <p className="text-xs text-gray-500 mt-2">
              Database connection status is not independently verified here.
            </p>
          </div>

          <div className="p-4 border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Info size={18} className="text-gray-500" />
              <p className="text-sm font-semibold text-gray-700">
                Environment
              </p>
            </div>

            <p className="text-sm text-gray-800 font-medium">
              Local / Offline Deployment
            </p>

            <p className="text-xs text-gray-500 mt-2">
              Designed for operation within the local environment.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-5 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-gray-700">
              Backend Connection
            </p>

            <p className="text-xs text-gray-500 mt-1">
              {lastChecked
                ? `Last checked: ${lastChecked.toLocaleTimeString()}`
                : "Checking backend connection..."}
            </p>
          </div>

          <button
            type="button"
            onClick={checkBackend}
            disabled={backendStatus === "checking"}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-60"
            style={{ backgroundColor: accent }}
          >
            <RefreshCw
              size={16}
              className={backendStatus === "checking" ? "animate-spin" : ""}
            />
            Check Connection
          </button>
        </div>
      </SettingsSection>

      <p className="text-center text-xs text-gray-400">
        AI Fault Detection & Equipment Monitoring System
      </p>

      {showUsernameSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="username-success-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle2 size={30} />
            </div>

            <h2
              id="username-success-title"
              className="text-lg font-semibold text-gray-800"
            >
              Username Updated!
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Your username has been updated successfully.
            </p>

            <button
              type="button"
              onClick={() => setShowUsernameSuccess(false)}
              className="mt-5 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white"
              style={{ backgroundColor: accent }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
