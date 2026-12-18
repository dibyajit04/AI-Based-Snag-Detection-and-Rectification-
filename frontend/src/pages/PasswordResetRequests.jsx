import { useCallback, useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Check,
  X,
  ShieldCheck,
  CalendarDays,
  User,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiRequest } from "../services/api";

const statusStyles = {
  Pending: "bg-orange-50 text-orange-700",
  Approved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
};

export default function PasswordResetRequests() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [reviewedCounts, setReviewedCounts] = useState({
    approved: 0,
    rejected: 0,
  });

  // Fetch actual pending requests from the backend
  const fetchRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await apiRequest(
        "/admin/password-reset-requests/pending"
      );

      setRequests(
        data.map((item) => ({
          ...item,
          name: item.full_name,
          status: "Pending",
          date: item.created_at
            ? new Date(item.created_at).toLocaleString()
            : "Date unavailable",
        }))
      );
    } catch (err) {
      setError(err.message || "Unable to fetch password reset requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Search requests
  const filteredRequests = useMemo(() => {
    const searchText = search.toLowerCase();

    return requests.filter(
      (request) =>
        request.username.toLowerCase().includes(searchText) ||
        request.name.toLowerCase().includes(searchText)
    );
  }, [requests, search]);

  // Approve request with a temporary password
  const handleApprove = async () => {
    if (!selectedRequest) return;

    if (temporaryPassword.trim().length < 8) {
      setError("Temporary password must contain at least 8 characters.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response = await apiRequest(
        `/admin/password-reset-requests/${selectedRequest.id}/approve`,
        {
          method: "PATCH",
          body: JSON.stringify({
            temporary_password: temporaryPassword,
          }),
        }
      );

      setRequests((previous) =>
        previous.filter((item) => item.id !== selectedRequest.id)
      );

      setReviewedCounts((previous) => ({
        ...previous,
        approved: previous.approved + 1,
      }));

      setSuccess(
        response.message ||
          "Password reset request approved successfully."
      );

      setSelectedRequest(null);
      setTemporaryPassword("");
    } catch (err) {
      setError(err.message || "Unable to approve the request.");
    } finally {
      setActionLoading(false);
    }
  };

  // Reject request
  const handleReject = async (request) => {
    const confirmed = window.confirm(
      `Are you sure you want to reject the password reset request from ${request.username}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const response = await apiRequest(
        `/admin/password-reset-requests/${request.id}/reject`,
        {
          method: "PATCH",
        }
      );

      setRequests((previous) =>
        previous.filter((item) => item.id !== request.id)
      );

      setReviewedCounts((previous) => ({
        ...previous,
        rejected: previous.rejected + 1,
      }));

      setSuccess(
        response.message || "Password reset request rejected successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to reject the request.");
    } finally {
      setActionLoading(false);
    }
  };

  const counts = {
    total: requests.length,
    pending: requests.length,
    approved: reviewedCounts.approved,
    rejected: reviewedCounts.rejected,
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Password Reset Requests
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review and manage user password recovery requests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchRequests(true)}
            disabled={refreshing || loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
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
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm flex justify-between gap-3">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Pending Requests",
            value: counts.pending,
            icon: Clock,
            color: "orange",
          },
          {
            label: "Approved This Session",
            value: counts.approved,
            icon: CheckCircle,
            color: "green",
          },
          {
            label: "Rejected This Session",
            value: counts.rejected,
            icon: XCircle,
            color: "red",
          },
          {
            label: "Total Pending",
            value: counts.total,
            icon: KeyRound,
            color: "blue",
          },
        ].map((item) => {
          const Icon = item.icon;

          const colors = {
            blue: "bg-blue-50 text-blue-600",
            orange: "bg-orange-50 text-orange-600",
            green: "bg-green-50 text-green-600",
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

      {/* Requests Section */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        {/* Search */}
        <div className="p-5 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Recovery Requests
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Review the reason provided by each user.
              </p>
            </div>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search user..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Request Cards */}
        <div className="p-5 space-y-4">

          {loading && (
            <div className="text-center py-12 text-sm text-slate-500">
              Loading password reset requests...
            </div>
          )}

          {!loading &&
            filteredRequests.map((request) => (
              <div
                key={request.id}
                className="border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                  {/* User Details */}
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 shrink-0 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                      <KeyRound size={20} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {request.name}
                      </h3>

                      <p className="text-sm text-slate-500 mt-0.5">
                        @{request.username}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <CalendarDays size={13} />
                          {request.date}
                        </span>

                        <span className="flex items-center gap-1">
                          <User size={13} />
                          User Account
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-medium self-start ${statusStyles.Pending}`}
                  >
                    Pending
                  </span>
                </div>

                {/* Reason */}
                <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    REASON FOR REQUEST
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {request.reason || "No reason provided."}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap justify-end gap-3 mt-4">
                  <button
                    onClick={() => handleReject(request)}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50"
                  >
                    <X size={16} />
                    Reject
                  </button>

                  <button
                    onClick={() => {
                      setSelectedRequest(request);
                      setTemporaryPassword("");
                      setError("");
                    }}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50"
                  >
                    <Check size={16} />
                    Approve Request
                  </button>
                </div>
              </div>
            ))}

          {!loading && filteredRequests.length === 0 && (
            <div className="text-center py-12">
              <div className="w-14 h-14 mx-auto rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <KeyRound size={25} />
              </div>
              <p className="text-sm font-medium text-slate-600 mt-3">
                No pending requests found.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                New password recovery requests will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing {filteredRequests.length} of {requests.length} pending requests
          </p>
          <span className="text-xs text-green-600">
            Live database connection
          </span>
        </div>
      </div>

      {/* Approve Request Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">

            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <ShieldCheck size={24} />
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              Approve Password Reset
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Create a temporary password for{" "}
              <strong>{selectedRequest.username}</strong>.
              The user will be required to change it after login.
            </p>

            <label className="block text-sm font-medium text-slate-700 mt-5 mb-2">
              Temporary Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={temporaryPassword}
                onChange={(e) => setTemporaryPassword(e.target.value)}
                placeholder="Enter temporary password"
                minLength={8}
                maxLength={128}
                className="w-full px-4 py-3 pr-12 rounded-lg border border-slate-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p className="text-xs text-slate-400 mt-2">
              Minimum 8 characters. Share this temporary password with the user through your approved offline process.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setTemporaryPassword("");
                  setError("");
                }}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium"
              >
                Cancel
              </button>

              <button
                onClick={handleApprove}
                disabled={actionLoading || temporaryPassword.trim().length < 8}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium disabled:opacity-50"
              >
                {actionLoading ? "Processing..." : "Confirm Approval"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
