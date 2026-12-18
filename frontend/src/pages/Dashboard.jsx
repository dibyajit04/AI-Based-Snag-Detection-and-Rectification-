import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../services/api";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  Cpu,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Upload,
  ArrowUpRight,
  ArrowRight,
  Wifi,
  Clock,
  Eye,
  LockKeyhole,
} from "lucide-react";

// Demo summary data
const stats = [
  {
    title: "Total Devices",
    value: "24",
    subtitle: "Registered equipment",
    icon: Cpu,
    iconColor: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Online Devices",
    value: "21",
    subtitle: "Currently operational",
    icon: Activity,
    iconColor: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Active Faults",
    value: "03",
    subtitle: "Requires attention",
    icon: AlertTriangle,
    iconColor: "text-red-600",
    bg: "bg-red-50",
  },
  {
    title: "System Health",
    value: "94.8%",
    subtitle: "Overall performance",
    icon: CheckCircle2,
    iconColor: "text-purple-600",
    bg: "bg-purple-50",
  },
];

// Demo chart data
const sensorData = [
  { time: "09:00", value: 42 },
  { time: "09:10", value: 46 },
  { time: "09:20", value: 43 },
  { time: "09:30", value: 51 },
  { time: "09:40", value: 48 },
  { time: "09:50", value: 58 },
  { time: "10:00", value: 54 },
  { time: "10:10", value: 63 },
  { time: "10:20", value: 57 },
  { time: "10:30", value: 68 },
  { time: "10:40", value: 61 },
  { time: "10:50", value: 72 },
];

// Demo alerts
const recentAlerts = [
  {
    device: "Cooling Unit CU-04",
    issue: "Temperature exceeded threshold",
    time: "10:42 AM",
    severity: "Critical",
    value: "89.4°C",
  },
  {
    device: "Power Supply PS-02",
    issue: "Voltage fluctuation detected",
    time: "10:35 AM",
    severity: "Warning",
    value: "238.6 V",
  },
  {
    device: "Hydraulic System HY-01",
    issue: "Pressure approaching limit",
    time: "10:18 AM",
    severity: "Warning",
    value: "174.2 PSI",
  },
];

function StatusBadge({ status }) {
  const styles = {
    Operational: "bg-green-50 text-green-700 border-green-100",
    Warning: "bg-amber-50 text-amber-700 border-amber-100",
    Fault: "bg-red-50 text-red-700 border-red-100",
    Active: "bg-green-50 text-green-700 border-green-100",
    Inactive: "bg-gray-100 text-gray-600 border-gray-200",
  };

  const dots = {
    Operational: "bg-green-500",
    Warning: "bg-amber-500",
    Fault: "bg-red-500",
    Active: "bg-green-500",
    Inactive: "bg-gray-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          dots[status] || "bg-gray-400"
        }`}
      />
      {status}
    </span>
  );
}

export default function Dashboard() {
  const fileInputRef = useRef(null);

  const { accent, theme } = useTheme();
  const isDark = theme === "dark";

  const [uploadedFile, setUploadedFile] = useState(null);
  const [devices, setDevices] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [deviceError, setDeviceError] = useState("");

  const totalDevices = devices.length;

  const activeDevices = devices.filter(
    (device) => device.is_active
  ).length;

  const equipmentDistribution = [
    {
      name: "Active",
      value: activeDevices,
      color: "#22c55e",
    },
    {
      name: "Inactive",
      value: totalDevices - activeDevices,
      color: "#ef4444",
    },
  ];

  const cardClass = isDark
    ? "bg-gray-800 border-gray-700"
    : "bg-white border-gray-200";

  const headingClass = isDark
    ? "text-gray-100"
    : "text-gray-800";

  const mutedClass = isDark
    ? "text-gray-400"
    : "text-gray-500";

  const dividerClass = isDark
    ? "border-gray-700"
    : "border-gray-100";

  const buttonClass = isDark
    ? "bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700"
    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50";

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      setUploadedFile(file.name);
    }
  };

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        setLoadingDevices(true);
        setDeviceError("");

        const data = await apiRequest("/devices/");
        setDevices(data);
      } catch (error) {
        console.error("Error fetching devices:", error);
        setDeviceError(
          "Unable to load devices. Please check the backend."
        );
      } finally {
        setLoadingDevices(false);
      }
    };

    fetchDevices();
  }, []);

  return (
    <div className="space-y-6">

      {/* Page Heading and Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${headingClass}`}>
            Dashboard Overview
          </h2>

          <p className={`text-sm mt-1 ${mutedClass}`}>
            Monitor equipment health, sensor data, and system alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls,.json,.txt"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition shadow-sm ${buttonClass}`}
          >
            <Upload size={16} />
            Upload Data
          </button>

          <Link
            to="/change-password"
            className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition shadow-sm ${buttonClass}`}
          >
            <LockKeyhole size={16} />
            Change Password
          </Link>

          <Link
            to="/devices"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition shadow-sm hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            <Plus size={16} />
            Add Device
          </Link>
        </div>
      </div>

      {/* Selected File Message */}
      {uploadedFile && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg px-4 py-3 border"
          style={{
            backgroundColor: `${accent}12`,
            borderColor: `${accent}35`,
          }}
        >
          <div
            className="flex items-center gap-2 text-sm"
            style={{ color: accent }}
          >
            <Upload size={16} />
            <span className="font-medium">{uploadedFile}</span>
            <span className="opacity-75">selected</span>
          </div>

          <button
            onClick={() => {
              setUploadedFile(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
            }}
            className="text-xs font-medium"
            style={{ color: accent }}
          >
            Clear
          </button>
        </div>
      )}

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div
          className={`${cardClass} border rounded-xl p-4 shadow-sm flex items-center gap-4`}
        >
          <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center">
            <Wifi size={20} className="text-green-600" />
          </div>

          <div className="flex-1">
            <p className={`text-sm font-semibold ${headingClass}`}>
              Monitoring Status
            </p>

            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-green-600 font-medium">
                Monitoring Active
              </span>
            </div>
          </div>
        </div>

        <div
          className={`${cardClass} border rounded-xl p-4 shadow-sm flex items-center gap-4`}
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${accent}15` }}
          >
            <Clock size={20} style={{ color: accent }} />
          </div>

          <div className="flex-1">
            <p className={`text-sm font-semibold ${headingClass}`}>
              Data Reception
            </p>

            <p className={`text-xs mt-1 ${mutedClass}`}>
              Last update: 10:52:14 AM
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          const value =
            loadingDevices
              ? "..."
              : stat.title === "Total Devices"
                ? totalDevices
                : stat.title === "Online Devices"
                  ? activeDevices
                  : stat.value;

          return (
            <div
              key={stat.title}
              className={`${cardClass} rounded-xl border p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <p className={`text-sm ${mutedClass}`}>
                  {stat.title}
                </p>

                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    stat.title === "Total Devices"
                      ? ""
                      : stat.bg
                  }`}
                  style={
                    stat.title === "Total Devices"
                      ? { backgroundColor: `${accent}15` }
                      : {}
                  }
                >
                  <Icon
                    size={20}
                    className={
                      stat.title === "Total Devices"
                        ? ""
                        : stat.iconColor
                    }
                    style={
                      stat.title === "Total Devices"
                        ? { color: accent }
                        : {}
                    }
                  />
                </div>
              </div>

              <h3 className={`text-2xl font-bold mt-4 ${headingClass}`}>
                {value}
              </h3>

              <p className={`text-xs mt-1 ${mutedClass}`}>
                {stat.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Sensor Chart */}
        <div
          className={`${cardClass} xl:col-span-2 border rounded-xl p-5 shadow-sm`}
        >
          <div className="flex items-start justify-between mb-5">
            <div>
              <h3 className={`font-semibold ${headingClass}`}>
                Live Sensor Monitoring
              </h3>

              <p className={`text-xs mt-1 ${mutedClass}`}>
                Sample sensor trend · Last 2 hours
              </p>
            </div>

            <span className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Live
            </span>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sensorData}>
                <defs>
                  <linearGradient
                    id="sensorGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={accent}
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor={accent}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke={isDark ? "#374151" : "#eef2f7"}
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="time"
                  tick={{
                    fontSize: 11,
                    fill: isDark ? "#9ca3af" : "#94a3b8",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fontSize: 11,
                    fill: isDark ? "#9ca3af" : "#94a3b8",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#1f2937" : "#ffffff",
                    borderColor: isDark ? "#374151" : "#e5e7eb",
                    borderRadius: "10px",
                    color: isDark ? "#f3f4f6" : "#1f2937",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={accent}
                  strokeWidth={2.5}
                  fill="url(#sensorGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Equipment Distribution */}
        <div
          className={`${cardClass} border rounded-xl p-5 shadow-sm`}
        >
          <h3 className={`font-semibold ${headingClass}`}>
            Equipment Status
          </h3>

          <p className={`text-xs mt-1 ${mutedClass}`}>
            Current device distribution
          </p>

          <div className="h-[220px] relative mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={equipmentDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={4}
                  stroke="none"
                >
                  {equipmentDistribution.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#1f2937" : "#ffffff",
                    borderColor: isDark ? "#374151" : "#e5e7eb",
                    color: isDark ? "#f3f4f6" : "#1f2937",
                    borderRadius: "10px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className={`text-2xl font-bold ${headingClass}`}>
                  {loadingDevices ? "..." : totalDevices}
                </p>

                <p className={`text-[10px] ${mutedClass}`}>
                  Devices
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mt-2">
            {equipmentDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className={mutedClass}>{item.name}</span>
                </div>

                <span className={`font-semibold ${headingClass}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Fault Alerts */}
      <div
        className={`${cardClass} border rounded-xl shadow-sm overflow-hidden`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${dividerClass}`}
        >
          <div>
            <h3 className={`font-semibold ${headingClass}`}>
              Recent Fault Alerts
            </h3>

            <p className={`text-xs mt-1 ${mutedClass}`}>
              Latest abnormal readings detected
            </p>
          </div>

          <Link
            to="/faults"
            className="text-xs font-medium flex items-center gap-1"
            style={{ color: accent }}
          >
            View all <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className={`divide-y ${dividerClass}`}>
          {recentAlerts.map((alert, index) => (
            <div
              key={index}
              className={`flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-4 transition ${
                isDark ? "hover:bg-gray-700/50" : "hover:bg-gray-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    alert.severity === "Critical"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <AlertTriangle size={17} />
                </div>

                <div>
                  <p className={`text-sm font-medium ${headingClass}`}>
                    {alert.device}
                  </p>

                  <p className={`text-xs mt-1 ${mutedClass}`}>
                    {alert.issue}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 ml-12 md:ml-0">
                <span
                  className={`text-sm font-medium ${
                    isDark ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  {alert.value}
                </span>

                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    alert.severity === "Critical"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  {alert.severity}
                </span>

                <span className={`text-xs whitespace-nowrap ${mutedClass}`}>
                  {alert.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment Overview */}
      <div
        className={`${cardClass} border rounded-xl shadow-sm overflow-hidden`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${dividerClass}`}
        >
          <div>
            <h3 className={`font-semibold ${headingClass}`}>
              Equipment Overview
            </h3>

            <p className={`text-xs mt-1 ${mutedClass}`}>
              Recently monitored equipment
            </p>
          </div>

          <Link
            to="/devices"
            className="text-xs font-medium flex items-center gap-1"
            style={{ color: accent }}
          >
            View all devices <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[800px] w-full text-sm">
            <thead
              className={
                isDark ? "bg-gray-900" : "bg-gray-50"
              }
            >
              <tr
                className={`text-left text-xs ${
                  isDark ? "text-gray-400" : "text-gray-500"
                }`}
              >
                <th className="px-5 py-3 font-medium">Device ID</th>
                <th className="px-5 py-3 font-medium">Equipment</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Latest Reading</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last Update</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className={`divide-y ${dividerClass}`}>
              {loadingDevices ? (
                <tr>
                  <td
                    colSpan="7"
                    className={`px-5 py-8 text-center ${mutedClass}`}
                  >
                    Loading devices...
                  </td>
                </tr>
              ) : deviceError ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-8 text-center text-red-500"
                  >
                    {deviceError}
                  </td>
                </tr>
              ) : devices.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className={`px-5 py-8 text-center ${mutedClass}`}
                  >
                    No devices registered yet. Add your first device to get started.
                  </td>
                </tr>
              ) : (
                devices.map((device) => (
                  <tr
                    key={device.id}
                    className={`transition ${
                      isDark ? "hover:bg-gray-700/50" : "hover:bg-gray-50"
                    }`}
                  >
                    <td className={`px-5 py-4 text-xs ${mutedClass}`}>
                      {device.id}
                    </td>

                    <td className={`px-5 py-4 font-medium ${headingClass}`}>
                      {device.device_name}
                    </td>

                    <td className={`px-5 py-4 ${mutedClass}`}>
                      {device.device_type}
                    </td>

                    <td className={`px-5 py-4 font-medium ${headingClass}`}>
                      {"—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge
                        status={device.is_active ? "Active" : "Inactive"}
                      />
                    </td>

                    <td className={`px-5 py-4 text-xs whitespace-nowrap ${mutedClass}`}>
                      {device.created_at
                        ? new Date(device.created_at).toLocaleString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        to="/devices"
                        title="View devices"
                        className="w-8 h-8 flex items-center justify-center rounded-lg transition"
                        style={{ color: accent }}
                      >
                        <Eye size={16} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          className={`px-5 py-3 border-t ${dividerClass} flex items-center justify-between`}
        >
          <p className={`text-xs ${mutedClass}`}>
            Showing {devices.length} of {totalDevices} equipment
          </p>

          <Link
            to="/devices"
            className="text-xs font-medium"
            style={{ color: accent }}
          >
            Manage equipment
          </Link>
        </div>
      </div>
    </div>
  );
}
