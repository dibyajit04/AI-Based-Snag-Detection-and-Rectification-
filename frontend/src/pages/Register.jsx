import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  Plane,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { apiRequest } from "../services/api";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: formData.fullName.trim(),
          username: formData.username.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      setSuccessMessage(
        response.message ||
          "Registration successful. Please wait for Admin approval."
      );

      setFormData({
        fullName: "",
        username: "",
        password: "",
        confirmPassword: "",
      });
    } catch (error) {
      setErrorMessage(
        error.message || "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* LEFT PANEL */}
      <section
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden
        bg-gradient-to-br from-slate-950 via-blue-950 to-slate-800
        text-white p-12 flex-col justify-between"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 70% 30%, #60a5fa 0, transparent 35%)",
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl bg-blue-500
            flex items-center justify-center"
          >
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
          <div
            className="w-16 h-16 rounded-2xl bg-blue-500/20
            border border-blue-400/40 flex items-center
            justify-center text-cyan-300 mb-7"
          >
            <ShieldCheck size={35} />
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
            Secure Access
            <br />
            <span className="text-cyan-400">Starts Here</span>
          </h1>

          <div className="w-20 h-1 bg-cyan-400 my-7 rounded-full" />

          <p className="text-slate-300 text-lg leading-relaxed max-w-lg">
            Create your account to access the equipment monitoring
            and fault detection platform.
          </p>

          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4">
              <div
                className="w-11 h-11 rounded-xl bg-blue-500/20
                flex items-center justify-center text-cyan-300"
              >
                <UserRound size={22} />
              </div>

              <div>
                <p className="font-semibold">Individual Account</p>
                <p className="text-sm text-slate-400">
                  Secure personal login credentials
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div
                className="w-11 h-11 rounded-xl bg-blue-500/20
                flex items-center justify-center text-cyan-300"
              >
                <ClipboardCheck size={22} />
              </div>

              <div>
                <p className="font-semibold">Admin Approval</p>
                <p className="text-sm text-slate-400">
                  Account activation after verification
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
      <section
        className="flex-1 flex items-center justify-center
        px-5 py-8 sm:px-10 bg-gradient-to-br from-white to-blue-50"
      >
        <div
          className="w-full max-w-md bg-white rounded-3xl
          shadow-xl shadow-blue-900/10 border border-slate-100
          p-7 sm:p-9"
        >
          <div className="text-center mb-7">
            <div
              className="w-14 h-14 mx-auto rounded-full
              border-2 border-blue-500 flex items-center
              justify-center text-blue-700 mb-4"
            >
              <UserRound size={27} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">
              Create Account
            </h2>

            <p className="text-slate-500 mt-2 text-sm">
              Register to access the monitoring system
            </p>
          </div>

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div
              className="mb-5 rounded-xl bg-green-50 border
              border-green-200 p-4 flex gap-3"
            >
              <CheckCircle2
                className="text-green-600 shrink-0"
                size={21}
              />
              <div>
                <p className="text-sm font-semibold text-green-800">
                  Registration Submitted
                </p>
                <p className="text-sm text-green-700 mt-1">
                  {successMessage}
                </p>
              </div>
            </div>
          )}

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div
              className="mb-5 rounded-xl bg-red-50 border
              border-red-200 p-3 flex gap-3"
            >
              <AlertCircle
                className="text-red-600 shrink-0"
                size={20}
              />
              <p className="text-sm text-red-700">
                {errorMessage}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* FULL NAME */}
            <div>
              <label
                className="block text-sm font-semibold
                text-slate-700 mb-2"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  disabled={isSubmitting}
                  placeholder="Enter your full name"
                  className="w-full pl-12 pr-4 py-3 rounded-xl
                  border border-slate-300 outline-none
                  focus:border-blue-500 focus:ring-4
                  focus:ring-blue-100 transition disabled:bg-slate-100"
                />
              </div>
            </div>

            {/* USERNAME */}
            <div>
              <label
                className="block text-sm font-semibold
                text-slate-700 mb-2"
              >
                Username
              </label>

              <div className="relative">
                <UserRound
                  className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  minLength={3}
                  maxLength={100}
                  disabled={isSubmitting}
                  placeholder="Choose a username"
                  className="w-full pl-12 pr-4 py-3 rounded-xl
                  border border-slate-300 outline-none
                  focus:border-blue-500 focus:ring-4
                  focus:ring-blue-100 transition disabled:bg-slate-100"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                className="block text-sm font-semibold
                text-slate-700 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  maxLength={128}
                  disabled={isSubmitting}
                  placeholder="Create a password"
                  className="w-full pl-12 pr-12 py-3 rounded-xl
                  border border-slate-300 outline-none
                  focus:border-blue-500 focus:ring-4
                  focus:ring-blue-100 transition disabled:bg-slate-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2
                  -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                className="block text-sm font-semibold
                text-slate-700 mb-2"
              >
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole
                  className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  maxLength={128}
                  disabled={isSubmitting}
                  placeholder="Confirm your password"
                  className="w-full pl-12 pr-12 py-3 rounded-xl
                  border border-slate-300 outline-none
                  focus:border-blue-500 focus:ring-4
                  focus:ring-blue-100 transition disabled:bg-slate-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2
                  -translate-y-1/2 text-slate-500"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-blue-800
              hover:bg-blue-900 disabled:bg-blue-400
              text-white font-semibold flex items-center
              justify-center gap-3 shadow-lg shadow-blue-900/20
              transition"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <ArrowRight size={20} />
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* APPROVAL INFORMATION */}
          <div
            className="mt-5 rounded-xl bg-blue-50 border
            border-blue-100 p-3 flex gap-3"
          >
            <ShieldCheck
              className="text-blue-700 shrink-0"
              size={20}
            />
            <p className="text-xs text-slate-600 leading-relaxed">
              Your account will remain pending until an administrator
              reviews and approves your registration.
            </p>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{" "}
            <Link
              to="/"
              className="font-semibold text-blue-700 hover:text-blue-900"
            >
              Login
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
