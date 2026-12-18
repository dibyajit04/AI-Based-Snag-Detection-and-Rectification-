import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  Clock,
  UserX,
  MoreHorizontal,
  Check,
  X,
  ShieldCheck,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../services/api";

const statusStyles = {
  Active: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Rejected: "bg-red-50 text-red-700",
};

function formatDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapUser(user) {
  return {
    id: user.id,
    name: user.full_name,
    username: user.username,
    role: user.role_id === 1 ? "Admin" : "User",
    date: formatDate(user.created_at),
    status:
      user.status === "approved"
        ? "Active"
        : user.status === "pending"
        ? "Pending"
        : "Rejected",
    backendStatus: user.status,
  };
}

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/admin/users");
      setUsers(data.map(mapUser));
    } catch (err) {
      setError(err.message || "Unable to fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUserAction = async (userId, action) => {
    setActionId(userId);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest(
        `/admin/users/${userId}/${action}`,
        { method: "PATCH" }
      );

      setSuccess(result.message || "User updated successfully.");
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Unable to update user.");
    } finally {
      setActionId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(searchText) ||
        user.username.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" || user.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  const counts = {
    total: users.length,
    active: users.filter((u) => u.status === "Active").length,
    pending: users.filter((u) => u.status === "Pending").length,
    rejected: users.filter((u) => u.status === "Rejected").length,
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            User Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage registered accounts and user access.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-sm">
            <ShieldCheck size={17} />
            Administrator Access
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: counts.total, icon: Users, color: "blue" },
          { label: "Active Users", value: counts.active, icon: UserCheck, color: "green" },
          { label: "Pending Approval", value: counts.pending, icon: Clock, color: "orange" },
          { label: "Rejected Accounts", value: counts.rejected, icon: UserX, color: "red" },
        ].map((item) => {
          const Icon = item.icon;

          const colors = {
            blue: "bg-blue-50 text-blue-600",
            green: "bg-green-50 text-green-600",
            orange: "bg-orange-50 text-orange-600",
            red: "bg-red-50 text-red-600",
          };

          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <div className={`p-2.5 rounded-lg ${colors[item.color]}`}>
                  <Icon size={19} />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-800 mt-3">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* User Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        {/* Search and Filters */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                All Registered Users
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Review and manage user accounts.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or username..."
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>

              <div className="relative">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full sm:w-40 appearance-none px-4 py-2.5 pr-9 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-blue-500"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[750px]">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-4 font-semibold">User</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">Registered</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-sm text-slate-500">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-600">
                      {user.role}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {user.date}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${statusStyles[user.status] || "bg-slate-100 text-slate-600"}`}>
                      {user.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {user.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleUserAction(user.id, "approve")}
                            disabled={actionId === user.id}
                            title="Approve registration"
                            className="p-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 disabled:opacity-50"
                          >
                            <Check size={16} />
                          </button>

                          <button
                            onClick={() => handleUserAction(user.id, "reject")}
                            disabled={actionId === user.id}
                            title="Reject registration"
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}

                      <button
                        title="More options"
                        className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"
                      >
                        <MoreHorizontal size={19} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-sm text-slate-400">
                    {error ? "Unable to load users." : "No users found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing {filteredUsers.length} of {users.length} users
          </p>
          <span className="text-xs text-green-600">
            Live database data
          </span>
        </div>
      </div>
    </div>
  );
}
