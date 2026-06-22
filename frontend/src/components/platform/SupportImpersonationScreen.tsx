"use client";
import React, { useState } from "react";
import { ShieldAlert, Play, StopCircle, History, UserCheck } from "lucide-react";
import { TenantRecord, SupportSession } from "../../data/platform";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface SupportImpersonationScreenProps {
  tenants: TenantRecord[];
  activeSession: SupportSession | null;
  pastSessions: SupportSession[];
  onStartImpersonation: (tenantId: string, reason: string) => void;
  onEndImpersonation: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function SupportImpersonationScreen({
  tenants,
  activeSession,
  pastSessions,
  onStartImpersonation,
  onEndImpersonation,
  showToast
}: SupportImpersonationScreenProps) {
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenantId || !reason.trim()) {
      showToast("error", "Please select a tenant and provide a debugging justification.");
      return;
    }
    onStartImpersonation(selectedTenantId, reason);
    setSelectedTenantId("");
    setReason("");
  };

  const headers: TableHeader[] = [
    { key: "startedAt", label: "Date / Time" },
    { key: "tenant", label: "Tenant Impersonated" },
    { key: "reason", label: "Justification Reason" },
    { key: "status", label: "Status" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Visual warning */}
      {!activeSession && (
        <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6 max-w-xl">
          <div className="space-y-2">
            <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3 flex items-center gap-2">
              <ShieldAlert className="text-brand-gold" size={18} /> Support Impersonation Console
            </h3>
            <p className="text-xs text-text-muted">
              Start a support session to view the platform through the perspective of a tenant administrator. All actions performed during impersonation are audit-logged.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="impersonate-tenant" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Target Tenant Workspace *
              </label>
              <select
                id="impersonate-tenant"
                required
                value={selectedTenantId}
                onChange={(e) => setSelectedTenantId(e.target.value)}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
              >
                <option value="">-- Select Tenant Organization --</option>
                {tenants.filter(t => t.status === "Active").map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (ID: {t.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="impersonate-reason" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Debugging Justification / Ticket ID *
              </label>
              <textarea
                id="impersonate-reason"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full min-h-24 p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                placeholder="Describe why access is required, e.g., Resolving SSO login flow exception under ticket #832."
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-color-border-subtle">
              <button
                type="submit"
                className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center gap-1.5"
              >
                <Play size={14} fill="currentColor" /> Start Support Session
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Impersonation Session Card */}
      {activeSession && (
        <div className="bg-color-warning-bg border border-brand-gold/15 p-6 rounded-radius-md shadow-md space-y-6 max-w-xl">
          <div className="flex items-center justify-between border-b border-brand-gold/10 pb-3">
            <h3 className="font-display font-semibold text-sm text-brand-navy flex items-center gap-2">
              <UserCheck className="text-brand-teal" size={18} /> Active Impersonation Session
            </h3>
            <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-brand-gold/20 text-brand-navy border border-brand-gold/15 animate-pulse">
              LIVE SESSION
            </span>
          </div>

          <div className="space-y-4 text-xs text-text-secondary">
            <div>
              <span className="text-text-muted block font-semibold">Tenant Impersonated:</span>
              <strong className="text-brand-navy text-sm">
                {tenants.find((t) => t.id === activeSession.tenantId)?.name || activeSession.tenantId}
              </strong>
            </div>

            <div>
              <span className="text-text-muted block font-semibold">Justification Reason:</span>
              <p className="bg-bg-white/70 p-3 rounded-radius-sm border border-color-border-subtle mt-1 text-text-primary leading-relaxed font-mono">
                {activeSession.reason}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-text-muted block font-semibold">Session Started:</span>
                <span className="font-bold text-brand-navy">{activeSession.startedAt}</span>
              </div>
              <div>
                <span className="text-text-muted block font-semibold">Impersonating Agent:</span>
                <span className="font-bold text-brand-navy">PLATFORM ADMIN 001 (plt-1)</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-brand-gold/10">
            <button
              type="button"
              onClick={onEndImpersonation}
              className="px-6 py-2.5 bg-color-danger text-bg-white rounded-radius-md text-sm font-bold shadow-sm hover:bg-color-danger-hover transition-default flex items-center gap-1.5"
            >
              <StopCircle size={14} /> End Impersonation Session
            </button>
          </div>
        </div>
      )}

      {/* History log of support sessions */}
      <div className="space-y-4">
        <h3 className="font-display font-semibold text-sm text-brand-navy flex items-center gap-2">
          <History size={16} /> Past Support Sessions History
        </h3>

        <AdminTable
          headers={headers}
          data={pastSessions}
          emptyMessage="No historical support sessions logged."
          renderRow={(ses) => {
            const tenant = tenants.find((t) => t.id === ses.tenantId);
            return (
              <tr key={ses.id} className="hover:bg-bg-subtle/40 transition-default">
                <td className="p-4 text-xs text-text-secondary whitespace-nowrap">
                  {ses.startedAt}
                </td>
                <td className="p-4 text-xs font-semibold text-brand-navy">
                  {tenant ? tenant.name : `Tenant ID: ${ses.tenantId}`}
                </td>
                <td className="p-4 text-xs text-text-muted">
                  {ses.reason}
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold border ${
                    ses.status === "Active"
                      ? "bg-color-warning-bg text-brand-gold border-brand-gold/15 animate-pulse"
                      : "bg-bg-subtle text-text-muted border-color-border-default"
                  }`}>
                    {ses.status}
                  </span>
                </td>
              </tr>
            );
          }}
        />
      </div>

    </div>
  );
}
