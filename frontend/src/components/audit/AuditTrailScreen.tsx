"use client";
import React, { useState } from "react";
import { Search, Eye, FileSpreadsheet, AlertOctagon, AlertTriangle, Info } from "lucide-react";
import { AuditEvent } from "../../data/audit";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface AuditTrailScreenProps {
  events: AuditEvent[];
  onOpenDetail: (event: AuditEvent) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function AuditTrailScreen({
  events,
  onOpenDetail,
  showToast
}: AuditTrailScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("All");
  const [selectedSeverity, setSelectedSeverity] = useState("All");
  const [selectedActor, setSelectedActor] = useState("All");

  // Sorting
  const [sortKey, setSortKey] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const modules = ["All", "Admin", "Compliance", "Assessments", "Certificates", "Reports", "System"];
  const severities = ["All", "Info", "Warning", "Critical"];
  
  // Get unique list of actors for filter
  const actors = ["All", ...Array.from(new Set(events.map((e) => e.actorName)))];

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const handleExportCSV = () => {
    showToast("info", "Compiling system audit trail archive...");
    setTimeout(() => {
      showToast("success", `Exported ${filteredEvents.length} security audit rows to CSV.`);
    }, 1200);
  };

  // Filter & Sort
  const filteredEvents = events
    .filter((evt) => {
      const matchesSearch =
        evt.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        evt.entityName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesModule = selectedModule === "All" || evt.module === selectedModule;
      const matchesSeverity = selectedSeverity === "All" || evt.severity === selectedSeverity;
      const matchesActor = selectedActor === "All" || evt.actorName === selectedActor;

      return matchesSearch && matchesModule && matchesSeverity && matchesActor;
    })
    .sort((a, b) => {
      const valA = a[sortKey as keyof AuditEvent] || "";
      const valB = b[sortKey as keyof AuditEvent] || "";

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB as string)
          : (valB as string).localeCompare(valA);
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "timestamp", label: "Timestamp", sortable: true },
    { key: "actorName", label: "Actor", sortable: true },
    { key: "module", label: "Module", sortable: true },
    { key: "action", label: "Action Logged", sortable: true },
    { key: "severity", label: "Severity", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const getSeverityBadge = (severity: AuditEvent["severity"]) => {
    switch (severity) {
      case "Critical":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            <AlertOctagon size={10} /> Critical
          </span>
        );
      case "Warning":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            <AlertTriangle size={10} /> Warning
          </span>
        );
      case "Info":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold bg-brand-teal/10 text-brand-teal border border-brand-teal/15">
            <Info size={10} /> Info
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Dashboard */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col xl:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full xl:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search by action, actor, target..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto justify-end">
          
          {/* Actor Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Actor:</span>
            <select
              value={selectedActor}
              onChange={(e) => setSelectedActor(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {actors.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          {/* Module Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Module:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {modules.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-text-secondary">Severity:</span>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="h-10 px-2.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              {severities.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="h-10 px-4 border border-color-border-default hover:bg-bg-subtle rounded-radius-md text-xs font-semibold text-text-secondary flex items-center gap-1.5 transition-default"
          >
            <FileSpreadsheet size={14} className="text-brand-teal" />
            <span>Export Log</span>
          </button>

        </div>

      </div>

      {/* Audit Table */}
      <AdminTable
        headers={headers}
        data={filteredEvents}
        emptyMessage="No audit trail events found matching selected filter criteria."
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        renderRow={(evt) => (
          <tr
            key={evt.id}
            onClick={() => onOpenDetail(evt)}
            className="cursor-pointer hover:bg-bg-subtle/40 transition-default"
          >
            <td className="p-4 text-xs text-text-secondary font-mono">
              {evt.timestamp}
            </td>
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {evt.actorName}
                </span>
                <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                  ID: {evt.actorId}
                </span>
              </div>
            </td>
            <td className="p-4 text-xs font-semibold text-text-secondary">
              {evt.module}
            </td>
            <td className="p-4 max-w-xs md:max-w-sm">
              <div>
                <span className="block text-xs font-bold text-brand-navy">
                  {evt.action}
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5 truncate" title={evt.entityName}>
                  Target: {evt.entityName}
                </span>
              </div>
            </td>
            <td className="p-4">
              {getSeverityBadge(evt.severity)}
            </td>
            <td className="p-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetail(evt);
                }}
                className="p-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-teal transition-default"
                title="View Audit Details"
              >
                <Eye size={12} />
              </button>
            </td>
          </tr>
        )}
      />

    </div>
  );
}
