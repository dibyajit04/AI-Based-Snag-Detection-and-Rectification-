import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setMessage("");
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage("New password and confirmation do not match.");
      setMessageType("error");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setMessage("New password must be different from current password.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: formData.currentPassword,
          new_password: formData.newPassword,
        }),
      });

      // Refresh the authenticated user information
      await refreshUser();

      setMessage(
        response.message || "Password changed successfully."
      );
      setMessageType("success");

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      // Redirect to Dashboard after successful password change
      navigate("/dashboard", { replace: true });

    } catch (error) {
      setMessage(error.message || "Unable to update password.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      key: "current",
      name: "currentPassword",
      label: "Current Password",
      placeholder: "Enter your current password",
    },
    {
      key: "new",
      name: "newPassword",
      label: "New Password",
      placeholder: "Enter your new password",
    },
    {
      key: "confirm",
      name: "confirmPassword",
      label: "Confirm New Password",
      placeholder: "Re-enter your new password",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Change Password
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Update your account password to keep your account secure.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
          <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center">
            <LockKeyhole className="text-blue-600" size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">
              Password Security
            </h3>
            <p className="text-xs text-slate-500">
              Verify your current password before changing it.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {field.label}
              </label>

              <div className="relative">
                <input
                  type={showPasswords[field.key] ? "text" : "password"}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  disabled={loading}
                  required
                  minLength={field.key !== "current" ? 8 : undefined}
                  maxLength={128}
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 pr-12 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition disabled:bg-slate-50"
                />

                <button
                  type="button"
                  onClick={() => togglePassword(field.key)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPasswords[field.key] ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>
          ))}

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">
            <ShieldCheck className="text-blue-600 shrink-0" size={20} />

            <div>
              <p className="text-sm font-medium text-blue-900">
                Password guidelines
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Use at least 8 characters. Choose a password that is difficult
                for others to guess.
              </p>
            </div>
          </div>

          {message && (
            <p
              className={`text-sm rounded-lg p-3 border ${
                messageType === "success"
                  ? "text-green-700 bg-green-50 border-green-100"
                  : "text-red-700 bg-red-50 border-red-100"
              }`}
            >
              {message}
            </p>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium px-6 py-3 rounded-lg text-sm transition"
            >
              {loading ? "Updating Password..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
