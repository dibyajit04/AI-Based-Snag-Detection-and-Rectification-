import { useState } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  Monitor,
  Cpu,
  Upload,
  Database,
  Bell,
  FileText,
  Download,
  Users,
  Settings,
  Save,
  RotateCcw,
  Info,
} from "lucide-react";

const initialPermissions = [
  { id: "dashboard", label: "View Dashboard", description: "Access the main system dashboard.", icon: LayoutDashboard },
  { id: "equipment", label: "View Equipment Status", description: "View equipment health and operating status.", icon: Monitor },
  { id: "devices", label: "View Devices", description: "Access the registered devices section.", icon: Cpu },
  { id: "upload", label: "Upload Files", description: "Upload equipment files and images.", icon: Upload },
  { id: "extracted", label: "View Extracted Data", description: "View extracted sensor and equipment data.", icon: Database },
  { id: "alerts", label: "View Alerts", description: "Access equipment fault alerts.", icon: Bell },
  { id: "reports", label: "View Reports", description: "View generated system reports.", icon: FileText },
  { id: "export", label: "Export Reports", description: "Download and export system reports.", icon: Download },
  { id: "users", label: "Manage Users", description: "Manage registered user accounts.", icon: Users },
  { id: "settings", label: "System Settings", description: "Access system configuration settings.", icon: Settings },
  { id: "assign", label: "Assign Permissions", description: "Configure permissions for system roles.", icon: ShieldCheck },
];

export default function RolePermissions() {
  const [permissions, setPermissions] = useState(
    initialPermissions.map((permission) => ({
      ...permission,
      enabled: [
        "dashboard",
        "equipment",
        "devices",
        "extracted",
        "alerts",
        "reports",
      ].includes(permission.id),
    }))
  );

  const [saved, setSaved] = useState(false);

  const enabledCount = permissions.filter((p) => p.enabled).length;

  const togglePermission = (id) => {
    setPermissions((previous) =>
      previous.map((permission) =>
        permission.id === id
          ? { ...permission, enabled: !permission.enabled }
          : permission
      )
    );
    setSaved(false);
  };

  const handleReset = () => {
    setPermissions(
      initialPermissions.map((permission) => ({
        ...permission,
        enabled: [
          "dashboard",
          "equipment",
          "devices",
          "extracted",
          "alerts",
          "reports",
        ].includes(permission.id),
      }))
    );
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    // Backend integration will be added later.
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Role Permissions
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure access permissions for system roles.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-sm">
          <ShieldCheck size={17} />
          Administrator Access
        </div>
      </div>

      {/* Role Information */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Selected Role
            </p>
            <div className="flex items-center gap-3 mt-2">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                <Users size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">User</h2>
                <p className="text-xs text-slate-500">
                  Standard system user role
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl px-5 py-3">
            <p className="text-xs text-slate-500">Enabled Permissions</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {enabledCount}
              <span className="text-sm font-medium text-slate-400">
                {" "}/ {permissions.length}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
        <Info size={19} className="text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-blue-800">
            Role-based permission management
          </p>
          <p className="text-xs text-blue-700 mt-1 leading-relaxed">
            Changes to the User role apply to all users assigned this role.
            Individual user permission overrides are not supported.
          </p>
        </div>
      </div>

      {/* Permission List */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">
              Permission Configuration
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Enable or disable access for the User role.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {permissions.length} Permissions
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {permissions.map((permission) => {
            const Icon = permission.icon;

            return (
              <div
                key={permission.id}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-800">
                      {permission.label}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {permission.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={permission.enabled}
                  aria-label={`${permission.label} permission`}
                  onClick={() => togglePermission(permission.id)}
                  className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${
                    permission.enabled ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      permission.enabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-5 border-t border-slate-100 bg-slate-50/50">
          <p className="text-xs text-slate-500">
            {enabledCount} of {permissions.length} permissions enabled
          </p>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={handleReset}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 bg-white rounded-lg hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              onClick={handleSave}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {saved && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-sm text-green-700">
          Permissions selected successfully in this preview. Backend saving is not connected yet.
        </div>
      )}
    </div>
  );
}
