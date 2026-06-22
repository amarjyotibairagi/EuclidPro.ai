"use client";
import React, { useState } from "react";
import { Search, ShieldAlert, AlertCircle, Info, Download } from "lucide-react";
import { GlobalAuditEvent, TenantRecord } from "../../data/platform";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface GlobalAuditScreenProps {
  events: GlobalAuditEvent[];
  tenants: TenantRecord[];
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function GlobalAuditScreen({
  events,
  tenants,
  showToast
}: GlobalAuditScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("All");

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.tenantId && ev.tenantId.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSeverity = selectedSeverity === "All" || ev.severity === selectedSeverity;

    return matchesSearch && matchesSeverity;
  });

  const getSeverityBadge = (severity: GlobalAuditEvent["severity"]) => {
    switch (severity) {
      case "Critical":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            <ShieldAlert size={10} /> Critical
          </span>
        );
      case "Warning":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            <AlertCircle size={10} /> Warning
          </span>
        );
      case "Info":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-info-bg text-brand-navy border border-color-info/15">
            <Info size={10} /> Info
          </span>
        );
    }
  };

  const headers: TableHeader[] = [
    { key: "timestamp", label: "Date & Time" },
    { key: "tenant", label: "Tenant Organization" },
    { key: "actor", label: "Actor" },
    { key: "action", label: "Action Type" },
    { key: "details", label: "Details Summary" },
    { key: "severity", label: "Severity" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Search and Filters */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search global audit log..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Severity:</span>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="All">All Levels</option>
              <option value="Info">Info</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => showToast("success", "Global Audit Logs exported in CSV format successfully.")}
            className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold flex items-center gap-1.5"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      <AdminTable
        headers={headers}
        data={filteredEvents}
        emptyMessage="No global audit logs match the specified search."
        renderRow={(ev) => {
          const tenant = tenants.find((t) => t.id === ev.tenantId);
          return (
            <tr key={ev.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4 text-xs text-text-secondary whitespace-nowrap">
                {ev.timestamp}
              </td>
              <td className="p-4 text-xs font-bold text-brand-navy">
                {tenant ? tenant.name : "Platform Level"}
              </td>
              <td className="p-4 text-xs text-text-primary whitespace-nowrap">
                {ev.actorName}
              </td>
              <td className="p-4">
                <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-subtle text-text-secondary border border-color-border-default whitespace-nowrap">
                  {ev.action}
                </span>
              </td>
              <td className="p-4 text-xs text-text-muted">
                {ev.details}
              </td>
              <td className="p-4">
                {getSeverityBadge(ev.severity)}
              </td>
            </tr>
          );
        }}
      />
    </div>
  );
}
