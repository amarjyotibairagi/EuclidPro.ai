"use client";
import React, { useState } from "react";
import { Search, Shield, User, ToggleLeft, ToggleRight } from "lucide-react";
import { PlatformUserRecord } from "../../data/platform";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface PlatformUsersScreenProps {
  users: PlatformUserRecord[];
  onToggleUserRole: (id: string) => void;
  onToggleUserStatus: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function PlatformUsersScreen({
  users,
  onToggleUserRole,
  onToggleUserStatus,
  showToast
}: PlatformUsersScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadge = (role: PlatformUserRecord["role"]) => {
    switch (role) {
      case "PLATFORM_ADMIN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-info-bg text-brand-navy border border-brand-navy/15">
            <Shield size={10} /> Admin
          </span>
        );
      case "SUPPORT_AGENT":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-secondary-bg text-color-secondary border border-color-secondary/15">
            <User size={10} /> Support
          </span>
        );
    }
  };

  const getStatusBadge = (status: PlatformUserRecord["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Active
          </span>
        );
      case "Inactive":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-subtle text-text-muted border border-color-border-default">
            Inactive
          </span>
        );
    }
  };

  const headers: TableHeader[] = [
    { key: "id", label: "User ID" },
    { key: "name", label: "Full Name" },
    { key: "role", label: "System Role" },
    { key: "status", label: "Status" },
    { key: "lastActive", label: "Last Active" },
    { key: "actions", label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search platform users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      <AdminTable
        headers={headers}
        data={filteredUsers}
        emptyMessage="No administrative platform users found."
        renderRow={(user) => (
          <tr key={user.id} className="hover:bg-bg-subtle/40 transition-default">
            <td className="p-4 text-xs font-mono font-bold text-brand-navy">
              {user.id}
            </td>
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {user.name}
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  {user.email}
                </span>
              </div>
            </td>
            <td className="p-4">
              {getRoleBadge(user.role)}
            </td>
            <td className="p-4">
              {getStatusBadge(user.status)}
            </td>
            <td className="p-4 text-xs text-text-secondary">
              {user.lastActive}
            </td>
            <td className="p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleUserRole(user.id);
                    showToast("success", `Role updated for ${user.name}`);
                  }}
                  className="px-2.5 py-1 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-[11px] font-semibold transition-default"
                  title="Toggle Role"
                >
                  Change Role
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleUserStatus(user.id);
                    showToast("info", `Status updated for ${user.name}`);
                  }}
                  className="p-1 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-text-secondary hover:text-brand-navy transition-default"
                  title={user.status === "Active" ? "Deactivate User" : "Activate User"}
                >
                  {user.status === "Active" ? (
                    <ToggleRight size={20} className="text-brand-teal" />
                  ) : (
                    <ToggleLeft size={20} />
                  )}
                </button>
              </div>
            </td>
          </tr>
        )}
      />
    </div>
  );
}
