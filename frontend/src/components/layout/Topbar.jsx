import { useState, useEffect, useRef } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  LockKeyhole,
  Clock,
  CalendarDays,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { apiRequest } from "../../services/api";

export default function Topbar({ pageTitle = "Dashboard" }) {
  const { user } = useAuth();
  const { accent, theme } = useTheme();

  const isDark = theme === "dark";
  const isAdmin = user?.role_id === 1;

  const [notifications, setNotifications] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // Live system date and time
  const [currentTime, setCurrentTime] = useState(new Date());

  const notificationRef = useRef(null);

  const displayName = user?.username || "User";
  const displayRole = isAdmin ? "Admin Account" : "User Account";
  const initials = displayName.slice(0, 2).toUpperCase();
  
  // Update system time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Fetch admin notifications
  const fetchNotifications = async () => {
    if (!isAdmin) return;

    try {
      setLoadingNotifications(true);
      setNotificationError("");

      const response = await apiRequest("/auth/admin/notifications");

      setNotifications(response?.notifications || []);
      setPendingCount(response?.pending_count || 0);
    } catch (error) {
      console.error("Notification fetch error:", error);
      setNotificationError("Unable to load notifications.");
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Initial fetch and automatic refresh
  useEffect(() => {
    if (!isAdmin) {
      setNotifications([]);
      setPendingCount(0);
      return;
    }

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, [isAdmin, user?.id]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString([], {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <header
      className={`h-[72px] border-b flex items-center justify-between px-6 lg:px-8 transition-colors duration-200 ${
        isDark
          ? "bg-gray-900 border-gray-700"
          : "bg-white border-gray-200"
      }`}
    >
      {/* Left Section */}
      <div>
        <h1
          className={`text-lg font-semibold ${
            isDark ? "text-gray-100" : "text-gray-800"
          }`}
        >
          {pageTitle}
        </h1>

        <p
          className={`text-xs mt-0.5 ${
            isDark ? "text-gray-400" : "text-gray-400"
          }`}
        >
          AI Fault Detection & Monitoring System
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        {/* Search */}
        <button
          type="button"
          className={`w-9 h-9 flex items-center justify-center rounded-lg transition ${
            isDark
              ? "text-gray-400 hover:bg-gray-800 hover:text-white"
              : "text-gray-500 hover:bg-gray-100"
          }`}
          title="Search"
        >
          <Search size={18} />
        </button>

        {/* Notifications - Admin Only */}
        {isAdmin && (
          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifications((previous) => !previous);
                if (!showNotifications) fetchNotifications();
              }}
              className={`relative w-9 h-9 flex items-center justify-center rounded-lg transition ${
                isDark
                  ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
              title="Notifications"
            >
              <Bell size={19} />

              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-white dark:ring-gray-900">
                  {pendingCount > 99 ? "99+" : pendingCount}
                </span>
              )}
            </button>

            {/* Notification Popup */}
            {showNotifications && (
              <div
                className={`absolute right-0 top-12 w-[350px] sm:w-[400px] max-h-[480px] rounded-xl border shadow-xl z-50 overflow-hidden ${
                  isDark
                    ? "bg-gray-900 border-gray-700"
                    : "bg-white border-gray-200"
                }`}
              >
                {/* Popup Header */}
                <div
                  className={`flex items-center justify-between p-4 border-b ${
                    isDark ? "border-gray-700" : "border-gray-100"
                  }`}
                >
                  <div>
                    <h3
                      className={`font-semibold text-sm ${
                        isDark ? "text-white" : "text-gray-800"
                      }`}
                    >
                      Notifications
                    </h3>

                    <p className="text-xs text-gray-400 mt-1">
                      {pendingCount} pending password reset requests
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={fetchNotifications}
                      disabled={loadingNotifications}
                      title="Refresh notifications"
                      className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <RefreshCw
                        size={15}
                        className={loadingNotifications ? "animate-spin" : ""}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                      title="Close"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-[360px] overflow-y-auto">
                  {notificationError ? (
                    <div className="p-6 text-center">
                      <AlertCircle
                        size={24}
                        className="mx-auto text-red-400 mb-2"
                      />
                      <p className="text-sm text-red-500">
                        {notificationError}
                      </p>
                      <button
                        type="button"
                        onClick={fetchNotifications}
                        className="mt-3 text-xs font-medium"
                        style={{ color: accent }}
                      >
                        Try again
                      </button>
                    </div>
                  ) : loadingNotifications && notifications.length === 0 ? (
                    <div className="p-8 text-center text-sm text-gray-400">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell
                        size={28}
                        className="mx-auto text-gray-300 mb-2"
                      />
                      <p
                        className={`text-sm font-medium ${
                          isDark ? "text-gray-200" : "text-gray-700"
                        }`}
                      >
                        No pending requests
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        New password reset requests will appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b transition ${
                          isDark
                            ? "border-gray-800 hover:bg-gray-800"
                            : "border-gray-100 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="w-9 h-9 shrink-0 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                            <LockKeyhole size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-sm font-semibold ${
                                  isDark
                                    ? "text-gray-100"
                                    : "text-gray-800"
                                }`}
                              >
                                Password Reset Request
                              </p>

                              <span className="text-[10px] px-2 py-1 rounded-full bg-amber-100 text-amber-700 shrink-0">
                                Pending
                              </span>
                            </div>

                            <p
                              className={`text-xs mt-2 ${
                                isDark ? "text-gray-300" : "text-gray-600"
                              }`}
                            >
                              <strong>{notification.full_name}</strong>
                              {" "}(@{notification.username})
                            </p>

                            <p className="text-xs text-gray-400 mt-2 break-words">
                              {notification.reason ||
                                "No reason provided."}
                            </p>

                            <div className="flex items-center gap-1 mt-3 text-[10px] text-gray-400">
                              <Clock size={12} />
                              {formatDate(notification.created_at)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Popup Footer */}
                <div
                  className={`p-3 text-center border-t ${
                    isDark ? "border-gray-700" : "border-gray-100"
                  }`}
                >
                  <p className="text-xs text-gray-400">
                    Notifications refresh automatically every 10 seconds.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live System Date and Time */}
        <div className="hidden md:flex flex-col items-start justify-center min-w-[145px]">
          <div
            className={`flex items-center gap-2 text-base font-semibold tabular-nums ${
              isDark ? "text-gray-100" : "text-gray-800"
            }`}
          >
            <Clock size={17} style={{ color: accent }} />
            {currentTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            })}
          </div>

          <div
            className={`flex items-center gap-1.5 mt-1 text-[11px] ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            <CalendarDays size={13} />
            {currentTime.toLocaleDateString([], {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Divider */}
        <div
          className={`h-8 w-px ${
            isDark ? "bg-gray-700" : "bg-gray-200"
          }`}
        />

        {/* User Profile */}
        <button
          type="button"
          className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition ${
            isDark ? "hover:bg-gray-800" : "hover:bg-gray-50"
          }`}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold"
            style={{
              backgroundColor: `${accent}20`,
              color: accent,
            }}
          >
            {initials}
          </div>

          <div className="hidden sm:block text-left">
            <p
              className={`text-xs font-semibold ${
                isDark ? "text-gray-200" : "text-gray-700"
              }`}
            >
              {displayName}
            </p>

            <p
              className={`text-[10px] ${
                isDark ? "text-gray-400" : "text-gray-400"
              }`}
            >
              {displayRole}
            </p>
          </div>

          <ChevronDown
            size={15}
            className={`hidden sm:block ${
              isDark ? "text-gray-400" : "text-gray-400"
            }`}
          />
        </button>
      </div>
    </header>
  );
}
