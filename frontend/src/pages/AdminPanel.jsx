import { Link } from "react-router-dom";

import {
  Users,
  UserCheck,
  UserPlus,
  KeyRound,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  MoreHorizontal,
  ChevronRight,
  LockKeyhole,   
} from "lucide-react";

const stats = [
  {
    title: "Total Users",
    value: "24",
    subtitle: "Registered accounts",
    icon: Users,
    color: "blue",
  },
  {
    title: "Pending Registrations",
    value: "05",
    subtitle: "Awaiting approval",
    icon: UserPlus,
    color: "orange",
  },
  {
    title: "Active Users",
    value: "19",
    subtitle: "Approved accounts",
    icon: UserCheck,
    color: "green",
  },
  {
    title: "Reset Requests",
    value: "03",
    subtitle: "Awaiting review",
    icon: KeyRound,
    color: "purple",
  },
];

const registrations = [
  { name: "Rahul Kumar", username: "rahul.k", date: "20 Nov 2026" },
  { name: "Amit Das", username: "amit.d", date: "19 Nov 2026" },
  { name: "Priya Sharma", username: "priya.s", date: "19 Nov 2026" },
];

const resetRequests = [
  { username: "user_01", date: "20 Nov 2026" },
  { username: "operator_02", date: "19 Nov 2026" },
];

const colorStyles = {
  blue: "bg-blue-50 text-blue-600",
  orange: "bg-orange-50 text-orange-600",
  green: "bg-green-50 text-green-600",
  purple: "bg-purple-50 text-purple-600",
};

export default function AdminPanel() {
  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage users, account requests and system permissions.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            to="/change-password"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-blue-700 transition"
          >
            <LockKeyhole size={16} />
            Change Password
          </Link>

          <div className="flex items-center gap-2 text-sm bg-blue-50 text-blue-700 px-4 py-2 rounded-lg border border-blue-100">
            <ShieldCheck size={17} />
            Administrator
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-xl ${colorStyles[item.color]}`}>
                  <Icon size={21} />
                </div>
                <MoreHorizontal size={20} className="text-slate-400" />
              </div>

              <h2 className="text-3xl font-bold text-slate-800 mt-4">
                {item.value}
              </h2>

              <p className="text-sm font-semibold text-slate-700 mt-1">
                {item.title}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Management Sections */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Registration Requests */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <div>
              <h2 className="font-semibold text-slate-800">
                Pending Registrations
              </h2> 
              <p className="text-xs text-slate-500 mt-1">
                Review new account requests
              </p>
            </div>

            <span className="bg-orange-50 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full">
              05 Pending
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {registrations.map((user) => (
              <div
                key={user.username}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                    {user.name.charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      @{user.username} · {user.date}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-md">
                  Pending
                </span>
              </div>
            ))}
          </div>

          <button className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-blue-700 p-4 border-t border-slate-100 hover:bg-slate-50">
            Manage Registrations
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Password Reset Requests */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <div>
              <h2 className="font-semibold text-slate-800">
                Password Reset Requests
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Review account recovery requests
              </p>
            </div>

            <span className="bg-purple-50 text-purple-600 text-xs font-semibold px-3 py-1 rounded-full">
              03 Requests
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {resetRequests.map((request) => (
              <div
                key={request.username}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                    <KeyRound size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {request.username}
                    </p>
                    <p className="text-xs text-slate-500">
                      Requested on {request.date}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-md">
                  Pending
                </span>
              </div>
            ))}
          </div>

          <button className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-blue-700 p-4 border-t border-slate-100 hover:bg-slate-50">
            Review Reset Requests
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Quick Management */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          System Management
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Users size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">
                  User Management
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  View and manage user accounts
                </p>
              </div>
            </div>
            <ArrowUpRight className="text-slate-400" size={20} />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                <ShieldCheck size={23} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">
                  Role Permissions
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Configure common User permissions
                </p>
              </div>
            </div>
            <ArrowUpRight className="text-slate-400" size={20} />
          </div>

        </div>
      </div>

      {/* Footer Information */}
      <div className="flex items-center gap-2 text-xs text-slate-400 pb-2">
        <Clock size={14} />
        Admin overview · Data shown here is currently sample data
      </div>

    </div>
  );
}
