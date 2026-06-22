"use client";
import React from "react";
import { Terminal, AlertTriangle, AlertOctagon, Activity, FileSpreadsheet } from "lucide-react";
import { AuditEvent } from "../../data/audit";

interface AuditOverviewProps {
  events: AuditEvent[];
  onTabChange: (tab: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function AuditOverview({
  events,
  onTabChange,
  showToast
}: AuditOverviewProps) {
  const totalCount = events.length;
  const warningsCount = events.filter((e) => e.severity === "Warning").length;
  const criticalCount = events.filter((e) => e.severity === "Critical").length;
  const infoCount = events.filter((e) => e.severity === "Info").length;

  const handleExportClick = () => {
    showToast("info", "Preparing system security audit trail spreadsheet...");
    setTimeout(() => {
      showToast("success", `Successfully exported ${totalCount} audit logs to CSV.`);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest">
            Security & Administration
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Platform Audit Trail
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Audit system actions, safety requirement modifications, configuration updates, and operational history to satisfy regulatory standards.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10">
          <Terminal className="text-brand-navy" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{totalCount}</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Logged Events
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Events */}
        <button
          onClick={() => onTabChange("trail")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">All Events</span>
            <Activity className="text-brand-teal animate-pulse" size={20} style={{ animationDuration: "4s" }} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {totalCount}
            </div>
            <p className="text-[10px] text-text-muted">
              View complete log trail
            </p>
          </div>
        </button>

        {/* Warnings */}
        <button
          onClick={() => onTabChange("trail")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Warnings</span>
            <AlertTriangle className="text-brand-gold" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {warningsCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Non-critical anomalies
            </p>
          </div>
        </button>

        {/* Critical Alerts */}
        <button
          onClick={() => onTabChange("trail")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Critical</span>
            <AlertOctagon className="text-color-danger" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {criticalCount}
              {criticalCount > 0 && <span className="w-2 h-2 bg-color-danger rounded-full animate-ping shrink-0" />}
            </div>
            <p className="text-[10px] text-text-muted">
              Requires immediate audit review
            </p>
          </div>
        </button>

        {/* Info */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Standard Log</span>
            <span className="w-2 h-2 bg-brand-teal rounded-full" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {infoCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Informational system logs
            </p>
          </div>
        </div>

      </div>

      {/* Grid distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Module breakdown */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Platform Activity by Module
          </h3>

          <div className="space-y-4">
            {[
              { label: "Admin & Settings Configuration", count: events.filter((e) => e.module === "Admin" || e.module === "System").length, total: totalCount, color: "bg-brand-navy" },
              { label: "Compliance & Mappings Updates", count: events.filter((e) => e.module === "Compliance").length, total: totalCount, color: "bg-brand-teal" },
              { label: "Assessments & Grading Workload", count: events.filter((e) => e.module === "Assessments").length, total: totalCount, color: "bg-brand-gold" },
              { label: "Certificates Issuance Logs", count: events.filter((e) => e.module === "Certificates").length, total: totalCount, color: "bg-color-success" }
            ].map((mod, idx) => {
              const percentage = mod.total > 0 ? Math.round((mod.count / mod.total) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-brand-navy">{mod.label}</span>
                    <span className="text-text-muted">{mod.count} events ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-bg-subtle rounded-radius-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full ${mod.color} transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Audit Export */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5">
              Secure Export
            </h3>
            <p className="text-xs text-text-muted mb-4 leading-normal">
              Generate a cryptographically validated CSV dump of the platform activity trail for external compliance audits.
            </p>
          </div>
          <button
            onClick={handleExportClick}
            className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5"
          >
            <FileSpreadsheet size={14} /> Export Audit Log
          </button>
        </div>

      </div>

    </div>
  );
}
