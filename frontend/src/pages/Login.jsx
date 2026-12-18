import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plane,
  User,
  LockKeyhole,
  Eye,
  EyeOff,
  Monitor,
  Bell,
  ChartNoAxesCombined,
  Settings,
  ArrowRight,
  UserRoundPlus,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Step 1: Authenticate user
      await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      // Step 2: Update shared authentication state
      const user = await refreshUser();

      if (!user) {
        throw new Error(
          "Login successful, but unable to load your account. Please try again."
        );
      }

      // Step 3: Redirect based on user role and password status
      if (user.must_change_password) {
        navigate("/change-password", { replace: true });
      } else if (user.role_id === 1) {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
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

        <div className="relative z-10">
          <div className="flex items-center gap-3">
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
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2
            rounded-full border border-blue-400/30 bg-blue-400/10
            px-4 py-2 text-sm text-blue-200">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            Intelligent Equipment Monitoring
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
            Equipment Monitoring
            <br />
            & <span className="text-cyan-400">Fault Detection</span>
            <br />
            System
          </h1>

          <div className="w-20 h-1 bg-cyan-400 my-7 rounded-full" />

          <p className="text-slate-300 text-lg leading-relaxed max-w-lg">
            Real-time monitoring, predictive analysis and fault
            detection for critical equipment.
          </p>

          <div className="grid grid-cols-4 gap-5 mt-12">
            {[
              { icon: Monitor, label: "Monitor", sub: "Equipment" },
              { icon: Bell, label: "Track", sub: "Alerts" },
              { icon: ChartNoAxesCombined, label: "Analyze", sub: "Performance" },
              { icon: Settings, label: "Manage", sub: "Devices" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="text-center">
                  <div className="mx-auto w-14 h-14 rounded-full
                    border border-blue-400/50 bg-blue-500/10
                    flex items-center justify-center text-cyan-300">
                    <Icon size={25} />
                  </div>
                  <p className="mt-3 font-semibold text-sm">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.sub}</p>
                </div>
              );
            })}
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
              <Plane size={30} />
            </div>

            <h2 className="text-3xl font-bold text-slate-900">
              Welcome Back
            </h2>
            <p className="text-slate-500 mt-2">
              Login to access the monitoring system
            </p>
          </div>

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
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl
                    border border-slate-300 outline-none
                    focus:border-blue-500 focus:ring-4
                    focus:ring-blue-100 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold
                text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2
                  -translate-y-1/2 text-slate-400" size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl
                    border border-slate-300 outline-none
                    focus:border-blue-500 focus:ring-4
                    focus:ring-blue-100 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2
                    -translate-y-1/2 text-slate-500">
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-blue-600"
                />
                Remember me
              </label>

              <Link to="/forgot-password"
                className="font-semibold text-blue-700 hover:text-blue-900">
                Forgot Password?
              </Link>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200
                text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-blue-800
                hover:bg-blue-900 disabled:opacity-60
                text-white font-semibold flex items-center
                justify-center gap-3 shadow-lg
                shadow-blue-900/20 transition">
              <ArrowRight size={20} />
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="flex items-center gap-4 my-7">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-sm text-slate-500">New user?</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <Link to="/register"
            className="w-full py-3.5 rounded-xl border
              border-blue-600 text-blue-700 font-semibold
              flex items-center justify-center gap-2
              hover:bg-blue-50 transition">
            <UserRoundPlus size={20} />
            Register Account
          </Link>

          <p className="text-center text-xs text-slate-400 mt-7">
            Authorized access only
          </p>
        </div>
      </section>
    </div>
  );
}
