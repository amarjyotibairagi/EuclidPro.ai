"use client";
import React, { useState } from "react";
import { History, Eye } from "lucide-react";
import { ConfigVersionRecord, initialConfigVersions } from "../../data/accessControl";
import { initialBaselines } from "../../data/platform";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import ConfigVersionDetailDrawer from "./ConfigVersionDetailDrawer";

interface ConfigVersionHistoryScreenProps {
  isPlatformBaseline?: boolean;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ConfigVersionHistoryScreen({
  isPlatformBaseline = false,
  showToast
}: ConfigVersionHistoryScreenProps) {
  
  // Convert Platform Baselines to ConfigVersionRecord format if in platform scope
  const loadInitialData = (): ConfigVersionRecord[] => {
    if (isPlatformBaseline) {
      return initialBaselines.map((b) => ({
        id: b.id,
        version: b.version,
        moduleArea: "Platform Baseline Provisioning",
        changedBy: "PLATFORM ADMIN 001",
        timestamp: `${b.createdAt} 09:00`,
        status: b.status === "Published" ? "Active" : "Draft",
        impact: "High",
        description: b.description,
        affectedRoles: ["ALL_ROLES"],
        affectedModules: ["Entire Platform Workspace"]
      }));
    }
    return initialConfigVersions;
  };

  const [versions, setVersions] = useState<ConfigVersionRecord[]>(loadInitialData());
  const [selectedVersion, setSelectedVersion] = useState<ConfigVersionRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const rollbackTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (rollbackTimeoutRef.current) {
        clearTimeout(rollbackTimeoutRef.current);
      }
    };
  }, []);

  const handleRollback = (versionId: string) => {
    const version = versions.find((v) => v.id === versionId);
    if (!version) return;

    showToast("warning", `[SIMULATION] Initiating system rollback sequence to version ${version.version}...`);
    
    // Simulate updating state locally
    rollbackTimeoutRef.current = setTimeout(() => {
      setVersions((prev) =>
        prev.map((v) => {
          if (v.id === versionId) {
            return { ...v, status: "Active" };
          }
          // Set others to Rolled Back or Superseded
          if (v.status === "Active") {
            return { ...v, status: "Superseded" };
          }
          return v;
        })
      );
      showToast("success", `[SIMULATION] Reverted system configuration state to v${version.version}.`);
    }, 1000);
  };


  const handleOpenDetails = (version: ConfigVersionRecord) => {
    setSelectedVersion(version);
    setIsDrawerOpen(true);
  };

  const getStatusBadge = (status: ConfigVersionRecord["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Active
          </span>
        );
      case "Superseded":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-subtle text-text-muted border border-color-border-default">
            Superseded
          </span>
        );
      case "Draft":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-info-bg text-brand-navy border border-brand-navy/15">
            Draft
          </span>
        );
      case "Rolled Back":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            Rolled Back
          </span>
        );
    }
  };

  const getImpactBadge = (impact: ConfigVersionRecord["impact"]) => {
    switch (impact) {
      case "High":
        return (
          <span className="inline-flex items-center px-1.5 py-0.25 rounded text-[9px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            High Impact
          </span>
        );
      case "Medium":
        return (
          <span className="inline-flex items-center px-1.5 py-0.25 rounded text-[9px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            Medium
          </span>
        );
      case "Low":
        return (
          <span className="inline-flex items-center px-1.5 py-0.25 rounded text-[9px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Low
          </span>
        );
    }
  };

  const headers: TableHeader[] = [
    { key: "version", label: "Release / Version" },
    { key: "moduleArea", label: "Functional Area" },
    { key: "changedBy", label: "Author" },
    { key: "timestamp", label: "Commit Timestamp" },
    { key: "impact", label: "System Impact" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Intro section */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
          <History className="text-brand-teal" size={18} />
          {isPlatformBaseline
            ? "Platform Provisioning & Baseline Version History"
            : "Tenant Configuration Version History"}
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          {isPlatformBaseline
            ? "Inspect core baseline releases used to provision tenant environments. Platform administrators can deploy new baselines and review historical deployment iterations below."
            : "Review chronological updates to compliance rules, notification triggers, and user access definitions. Revert configurations to historical commits in case of service regressions."}
        </p>
      </div>

      {/* Version History Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Version Commits Log</h4>
        <AdminTable
          headers={headers}
          data={versions}
          renderRow={(ver) => (
            <tr key={ver.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4 font-semibold text-brand-navy text-xs md:text-sm">
                v{ver.version}
              </td>
              <td className="p-4 text-xs font-semibold text-brand-navy">
                {ver.moduleArea}
              </td>
              <td className="p-4 text-xs text-text-secondary">
                {ver.changedBy}
              </td>
              <td className="p-4 text-xs text-text-secondary font-mono">
                {ver.timestamp}
              </td>
              <td className="p-4">
                {getImpactBadge(ver.impact)}
              </td>
              <td className="p-4">
                {getStatusBadge(ver.status)}
              </td>
              <td className="p-4">
                <button
                  type="button"
                  onClick={() => handleOpenDetails(ver)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold transition-default"
                >
                  <Eye size={12} /> Inspect
                </button>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Detail & Rollback Drawer */}
      <ConfigVersionDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        version={selectedVersion}
        onRollback={handleRollback}
      />

    </div>
  );
}
