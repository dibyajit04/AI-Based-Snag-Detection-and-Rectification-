import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

import {
  LayoutDashboard,
  Cpu,
  Activity,
  AlertTriangle,
  BarChart3,
  History,
  FileText,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Shield,
  ShieldCheck,
  Zap,
  CircleHelp,
  LogOut,
  KeyRound,
  Database,
} from "lucide-react";

const navigation = [
  {
    title: "MAIN",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "All Devices", path: "/devices", icon: Cpu },
      { name: "Live Monitoring", path: "/monitoring", icon: Activity },
      { name: "Fault Detection", path: "/faults", icon: AlertTriangle },
    ],
  },
  {
    title: "SENSOR DATA",
    items: [
      {
        name: "Sensor Data",
        icon: Database,
        children: [
          {
            name: "Reference Data",
            path: "/sensor-data/reference-data",
            icon: FileText,
          },
        ],
      },
    ],
  },
  {
    title: "ANALYSIS",
    items: [
      { name: "Analytics", path: "/analytics", icon: BarChart3 },
      { name: "Historical Data", path: "/history", icon: History },
      { name: "Reports", path: "/reports", icon: FileText },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "User Management",
        path: "/users",
        icon: Users,
        adminOnly: true,
      },
      {
        name: "Password Requests",
        path: "/admin/password-requests",
        icon: KeyRound,
        adminOnly: true,
      },
      {
        name: "Role Permissions",
        path: "/admin/permissions",
        icon: ShieldCheck,
        adminOnly: true,
      },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [sensorDataOpen, setSensorDataOpen] = useState(false);

  const { user, logout } = useAuth();
  const { accent } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role_id === 1;

  // Automatically expand Sensor Data on its page
  useEffect(() => {
    if (location.pathname.startsWith("/sensor-data")) {
      setSensorDataOpen(true);
    }
  }, [location.pathname]);

  const handleSensorDataClick = () => {
    if (collapsed) {
      setCollapsed(false);
      setSensorDataOpen(true);
      return;
    }

    setSensorDataOpen((previous) => !previous);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName = user?.username || "User";
  const displayRole = isAdmin ? "System Admin" : "Standard User";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      <aside
        className={`${
          collapsed ? "w-[76px]" : "w-[250px]"
        } h-screen bg-[#111827] text-gray-300 flex flex-col border-r border-gray-800 transition-all duration-300 shrink-0`}
      >
        {/* Brand */}
        <div className="h-[76px] flex items-center justify-between px-5 border-b border-gray-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg transition-colors duration-200"
              style={{
                backgroundColor: accent,
                boxShadow: `0 8px 20px ${accent}40`,
              }}
            >
              <Shield size={21} className="text-white" />
            </div>

            {!collapsed && (
              <div className="whitespace-nowrap">
                <h1 className="text-white font-semibold text-sm tracking-wide">
                  FAULT DETECTION
                </h1>
                <p className="text-[10px] text-gray-500 tracking-[2px] mt-1">
                  MONITORING SYSTEM
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Collapse Button */}
        <div className="flex justify-end px-3 pt-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-800 hover:text-white transition"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
          {navigation.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.adminOnly || isAdmin
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                {!collapsed && (
                  <p className="px-3 mb-2 text-[10px] font-semibold tracking-[1.5px] text-gray-500">
                    {section.title}
                  </p>
                )}

                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;

                    // Expandable menu items
                    if (item.children) {
                      const childIsActive = item.children.some(
                        (child) => location.pathname === child.path
                      );

                      return (
                        <div key={item.name}>
                          <button
                            type="button"
                            onClick={handleSensorDataClick}
                            title={collapsed ? item.name : ""}
                            style={
                              childIsActive
                                ? {
                                    color: accent,
                                  }
                                : {}
                            }
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-all duration-200 ${
                              childIsActive
                                ? "font-medium"
                                : "text-gray-400 hover:bg-gray-800 hover:text-white"
                            } ${collapsed ? "justify-center" : ""}`}
                          >
                            <Icon size={18} className="shrink-0" />

                            {!collapsed && (
                              <>
                                <span className="flex-1 text-left whitespace-nowrap">
                                  {item.name}
                                </span>

                                <ChevronDown
                                  size={15}
                                  className={`transition-transform duration-200 ${
                                    sensorDataOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </>
                            )}
                          </button>

                          {/* Submenu */}
                          {!collapsed && sensorDataOpen && (
                            <div className="mt-1 ml-4 pl-4 border-l border-gray-700 space-y-1">
                              {item.children.map((child) => {
                                const ChildIcon = child.icon;

                                return (
                                  <NavLink
                                    key={child.path}
                                    to={child.path}
                                    style={({ isActive }) =>
                                      isActive
                                        ? {
                                            backgroundColor: `${accent}20`,
                                            color: accent,
                                            borderLeft: `2px solid ${accent}`,
                                          }
                                        : {}
                                    }
                                    className={({ isActive }) =>
                                      `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all duration-200 ${
                                        isActive
                                          ? "font-semibold"
                                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                      }`
                                    }
                                  >
                                    <ChildIcon size={16} />
                                    <span>{child.name}</span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Normal navigation items
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        title={collapsed ? item.name : ""}
                        style={({ isActive }) =>
                          isActive
                            ? {
                                backgroundColor: accent,
                                color: "#ffffff",
                                boxShadow: `0 5px 15px ${accent}35`,
                              }
                            : {}
                        }
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-all duration-200 ${
                            isActive
                              ? "font-medium"
                              : "text-gray-400 hover:bg-gray-800 hover:text-white"
                          } ${collapsed ? "justify-center" : ""}`
                        }
                      >
                        <Icon size={18} className="shrink-0" />

                        {!collapsed && (
                          <span className="whitespace-nowrap">
                            {item.name}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Emergency Stop */}
        <div className="px-3 pb-3">
          <button
            onClick={() => setShowEmergencyModal(true)}
            className={`w-full flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-500/60 transition-all px-3 py-3 ${
              collapsed ? "justify-center" : ""
            }`}
            title="Emergency Stop"
          >
            <Zap size={18} className="shrink-0" />

            {!collapsed && (
              <span className="text-xs font-semibold tracking-wide">
                EMERGENCY STOP
              </span>
            )}
          </button>
        </div>

        {/* User Profile */}
        <div className="border-t border-gray-800 p-3">
          <div
            className={`flex items-center gap-3 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
              style={{ backgroundColor: accent }}
            >
              {initials}
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">
                  {displayName}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {displayRole}
                </p>
              </div>
            )}
          </div>

          {!collapsed && (
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                title="Help"
                className="flex-1 flex items-center gap-2 text-xs text-gray-500 hover:text-gray-200 transition px-2 py-1.5"
              >
                <CircleHelp size={15} />
                Help
              </button>

              <button
                onClick={handleLogout}
                className="flex-1 flex items-center gap-2 text-xs text-gray-500 hover:text-red-400 transition px-2 py-1.5"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Emergency Stop Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Emergency Stop
            </h2>

            <p className="text-sm text-gray-600 mt-2 leading-6">
              This control is not connected to the equipment yet. No device or
              system will be stopped by this action.
            </p>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
