"use client";
import React from "react";
import AdminDrawer from "../admin/AdminDrawer";
import { ConfigVersionRecord } from "../../data/accessControl";
import { Calendar, User, RefreshCw, AlertTriangle } from "lucide-react";

interface ConfigVersionDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  version: ConfigVersionRecord | null;
  onRollback: (versionId: string) => void;
}

export default function ConfigVersionDetailDrawer({
  isOpen,
  onClose,
  version,
  onRollback
}: ConfigVersionDetailDrawerProps) {
  if (!version) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRollback(version.id);
    onClose();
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
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            High Impact
          </span>
        );
      case "Medium":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            Medium Impact
          </span>
        );
      case "Low":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Low Impact
          </span>
        );
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title={`Version Details - v${version.version}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header Summary */}
        <div className="bg-bg-surface border border-color-border-subtle p-5 rounded-radius-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted font-bold font-mono">
              ID: {version.id}
            </span>
            <div className="flex items-center gap-1.5">
              {getStatusBadge(version.status)}
              {getImpactBadge(version.impact)}
            </div>
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-brand-navy">
              {version.moduleArea}
            </h3>
            <p className="text-xs text-text-muted mt-1.5 leading-relaxed">
              {version.description}
            </p>
          </div>
        </div>

        {/* Detailed Fields */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Change Metadata
          </h4>
          
          <div className="space-y-3 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <User size={14} className="text-brand-teal" />
              <span>Authored By: <strong className="text-brand-navy">{version.changedBy}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-brand-teal" />
              <span>Timestamp: <strong className="text-brand-navy">{version.timestamp}</strong></span>
            </div>
          </div>
        </div>

        {/* Affected Subsystems */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Impact Analysis
          </h4>

          <div className="space-y-3">
            <div>
              <span className="text-[10px] text-text-muted font-bold block mb-1">AFFECTED SYSTEM MODULES</span>
              <div className="flex flex-wrap gap-1">
                {version.affectedModules.map((mod) => (
                  <span
                    key={mod}
                    className="inline-flex items-center px-2 py-0.5 rounded bg-bg-subtle border border-color-border-subtle text-xs text-brand-navy font-semibold"
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-text-muted font-bold block mb-1">AFFECTED ACCESS ROLES</span>
              <div className="flex flex-wrap gap-1">
                {version.affectedRoles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center px-2 py-0.5 rounded bg-bg-subtle border border-color-border-subtle text-xs text-brand-navy font-semibold"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Rollback Action Section */}
        {version.status !== "Rolled Back" && (
          <div className="pt-4 border-t border-color-border-subtle space-y-4">
            <div className="p-4 bg-color-warning-bg/40 border border-brand-gold/20 rounded-radius-md flex gap-3">
              <AlertTriangle className="text-brand-gold shrink-0 mt-0.5" size={16} />
              <div className="space-y-1">
                <span className="text-xs font-bold text-brand-navy block">Simulate Version Rollback</span>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  Rolling back this configuration will revert compliance thresholds, notification triggers, and user access patterns to the values associated with this release. This action will be logged in the audit trail.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-color-danger hover:bg-red-700 text-bg-white text-xs font-bold rounded shadow-sm hover:shadow-red-glow transition-default"
            >
              <RefreshCw size={14} />
              Revert to v{version.version}
            </button>
          </div>
        )}

      </form>
    </AdminDrawer>
  );
}
