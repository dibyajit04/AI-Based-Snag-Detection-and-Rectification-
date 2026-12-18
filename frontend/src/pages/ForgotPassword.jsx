import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plane,
  LockKeyhole,
  User,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle,
} from "lucide-react";
import { apiRequest } from "../services/api";

export default function ForgotPassword() {
  const [formData, setFormData] = useState({
    username: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          username: formData.username.trim().toLowerCase(),
          reason: formData.reason.trim(),
        }),
      });

      setSuccessMessage(response.message);

      setFormData({
        username: "",
        reason: "",
      });

    } catch (error) {
      setErrorMessage(
        error.message || "Unable to submit your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* LEFT PANEL */}
      <section className="hidden lg:flex lg:w-1/2 relative overflow-hidden
        bg-gradient-to-br from-slate-950 via-blue-950 to-slate-800
        text-white p-12 flex-col justify-between">

        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 70% 30%, #60a5fa 0, transparent 35%)",
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500
            flex items-center justify-center">
            <Plane size={27} />
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-wide">
              AI FAULT DETECTION
            </h2>
            <p className="text-blue-200 text-sm">
              Equipment Monitoring System
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/20
            border border-blue-400/40 flex items-center
            justify-center text-cyan-300 mb-7">
            <ShieldCheck size={35} />
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
            Account
            <br />
            <span className="text-cyan-400">Recovery</span>
            <br />
            Assistance
          </h1>

          <div className="w-20 h-1 bg-cyan-400 my-7 rounded-full" />

          <p className="text-slate-300 text-lg leading-relaxed max-w-lg">
            Request a secure password reset through your
            system administrator.
          </p>

          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-500/20
                flex items-center justify-center text-cyan-300">
                <ClipboardCheck size={22} />
              </div>
              <div>
                <p className="font-semibold">Admin Verification</p>
                <p className="text-sm text-slate-400">
                  Every request is reviewed by Admin
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-500/20
                flex items-center justify-center text-cyan-300">
                <LockKeyhole size={22} />
              </div>
              <div>
                <p className="font-semibold">Secure Recovery</p>
                <p className="text-sm text-slate-400">
                  Protected account recovery process
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Offline-ready system • Secure access • Centralized monitoring
        </p>
      </section>

      {/* RIGHT PANEL */}
      <section className="flex-1 flex items-center justify-center
        px-5 py-10 sm:px-10 bg-gradient-to-br from-white to-blue-50">

        <div className="w-full max-w-md bg-white rounded-3xl
          shadow-xl shadow-blue-900/10 border border-slate-100
          p-7 sm:p-10">

          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-full
              border-2 border-blue-500 flex items-center
              justify-center text-blue-700 mb-5">
              <LockKeyhole size={29} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">
              Forgot Password?
            </h2>

            <p className="text-slate-500 mt-2 text-sm leading-relaxed">
              Submit a request to your administrator to reset
              your account password.
            </p>
          </div>

          {successMessage && (
            <div className="mb-5 p-4 rounded-xl bg-green-50
              border border-green-200 text-green-700">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle size={19} />
                Request Submitted
              </div>
              <p className="text-sm mt-2 leading-relaxed">
                {successMessage}
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 p-4 rounded-xl bg-red-50
              border border-red-200 text-red-700 text-sm">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold
                text-slate-700 mb-2">
                Username
              </label>

              <div className="relative">
                <User className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400" size={19} />

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  disabled={loading}
                  placeholder="Enter your registered username"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl
                    border border-slate-300 outline-none
                    focus:border-blue-500 focus:ring-4
                    focus:ring-blue-100 transition disabled:bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold
                text-slate-700 mb-2">
                Reason for Request
              </label>

              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                disabled={loading}
                rows={4}
                placeholder="Briefly explain why you need a password reset..."
                className="w-full px-4 py-3 rounded-xl
                  border border-slate-300 outline-none resize-none
                  focus:border-blue-500 focus:ring-4
                  focus:ring-blue-100 transition disabled:bg-slate-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-blue-800
                hover:bg-blue-900 disabled:opacity-60
                disabled:cursor-not-allowed text-white font-semibold
                flex items-center justify-center gap-3
                shadow-lg shadow-blue-900/20 transition"
            >
              <ArrowRight size={20} />
              {loading ? "Submitting Request..." : "Submit Request"}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-amber-50
            border border-amber-200 p-4 flex gap-3">
            <Clock className="text-amber-600 shrink-0" size={21} />

            <p className="text-xs text-slate-600 leading-relaxed">
              Your request will remain pending until an administrator
              reviews and approves it.
            </p>
          </div>

          <p className="text-center text-sm text-slate-500 mt-7">
            Remember your password?{" "}
            <Link to="/"
              className="font-semibold text-blue-700 hover:text-blue-900">
              Back to Login
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
