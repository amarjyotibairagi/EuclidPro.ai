"use client";
import React, { useState } from "react";
import { Landmark, ArrowRight, ShieldAlert, CheckCircle, Clock, History } from "lucide-react";
import { TenantRecord, TenantProvisioningBaseline, GlobalAuditEvent } from "../../data/platform";
import { NavItem } from "../../types/navigation";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface TenantOnboardingScreenProps {
  subpage: "overview" | "provision" | "history";
  tenants: TenantRecord[];
  baselines: TenantProvisioningBaseline[];
  globalEvents: GlobalAuditEvent[];
  onProvisionBaseline: (tenantId: string, baselineId: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  provisionPageItem?: NavItem;
  historyPageItem?: NavItem;
  overviewPageItem?: NavItem;
}

export default function TenantOnboardingScreen({
  subpage,
  tenants,
  baselines,
  globalEvents,
  onProvisionBaseline,
  showToast,
  onPageChange,
  provisionPageItem,
  historyPageItem,
  overviewPageItem
}: TenantOnboardingScreenProps) {
  // Provision Form states
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [selectedBaselineId, setSelectedBaselineId] = useState("");

  const handleProvisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenantId || !selectedBaselineId) {
      showToast("error", "Please select both a tenant organization and a configuration baseline.");
      return;
    }
    onProvisionBaseline(selectedTenantId, selectedBaselineId);
    setSelectedTenantId("");
    setSelectedBaselineId("");
    if (historyPageItem) {
      onPageChange(historyPageItem);
    }
  };

  const getStepIcon = (isCompleted: boolean) => {
    return isCompleted ? (
      <CheckCircle size={18} className="text-color-success shrink-0" />
    ) : (
      <Clock size={18} className="text-text-muted shrink-0 animate-pulse" />
    );
  };

  if (subpage === "provision") {
    const onboardingTenants = tenants.filter((t) => t.status === "Onboarding" || t.complianceBaselineStatus !== "Provisioned");
    return (
      <div className="space-y-6 max-w-xl">
        <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Provision Compliance Baseline
          </h3>

          <form onSubmit={handleProvisionSubmit} className="space-y-4">
            <div>
              <label htmlFor="tenant-select" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Target Tenant Workspace *
              </label>
              <select
                id="tenant-select"
                required
                value={selectedTenantId}
                onChange={(e) => setSelectedTenantId(e.target.value)}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
              >
                <option value="">-- Select Target Workspace --</option>
                {onboardingTenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.complianceBaselineStatus} baseline)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="baseline-select" className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Configuration Baseline Version *
              </label>
              <select
                id="baseline-select"
                required
                value={selectedBaselineId}
                onChange={(e) => setSelectedBaselineId(e.target.value)}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
              >
                <option value="">-- Select Baseline Config --</option>
                {baselines.filter(b => b.status === "Published").map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} - {b.version}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-color-warning-bg border border-brand-gold/15 p-4 rounded-radius-md flex items-start gap-3">
              <ShieldAlert className="text-brand-gold shrink-0 mt-0.5" size={18} />
              <p className="text-xs text-text-secondary leading-relaxed">
                <strong>WARNING:</strong> Provisioning a compliance baseline sets initial schemas, competencies, certification rules, and default templates. Unprovisioned workspaces will not be operational until this configuration is applied.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-color-border-subtle">
              <button
                type="button"
                onClick={() => overviewPageItem && onPageChange(overviewPageItem)}
                className="px-4 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default text-text-secondary hover:bg-bg-subtle transition-default"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
              >
                Deploy Configuration
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (subpage === "history") {
    const baselinePushes = globalEvents.filter((ev) => ev.action === "Provision Baseline" || ev.action === "Baseline Upgraded");
    const headers: TableHeader[] = [
      { key: "timestamp", label: "Date Applied" },
      { key: "tenant", label: "Tenant Organization" },
      { key: "action", label: "Action" },
      { key: "details", label: "Details Summary" }
    ];
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-brand-navy">
            Baseline Deploy History
          </h3>
          {overviewPageItem && (
            <button
              type="button"
              onClick={() => onPageChange(overviewPageItem)}
              className="px-3 py-1.5 text-xs rounded-radius-md border border-color-border-default hover:bg-bg-white transition-default text-text-secondary flex items-center gap-1.5"
            >
              <History size={14} /> Back to Overview
            </button>
          )}
        </div>

        <AdminTable
          headers={headers}
          data={baselinePushes}
          emptyMessage="No baseline configurations deployed yet."
          renderRow={(ev) => {
            const tenant = tenants.find((t) => t.id === ev.tenantId);
            return (
              <tr key={ev.id} className="hover:bg-bg-subtle/40 transition-default">
                <td className="p-4 text-xs text-text-secondary whitespace-nowrap">
                  {ev.timestamp}
                </td>
                <td className="p-4 text-xs font-semibold text-brand-navy">
                  {tenant ? tenant.name : `Tenant ID: ${ev.tenantId}`}
                </td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-bg-subtle text-text-secondary border border-color-border-default">
                    {ev.action}
                  </span>
                </td>
                <td className="p-4 text-xs text-text-muted">
                  {ev.details}
                </td>
              </tr>
            );
          }}
        />
      </div>
    );
  }

  // Overview
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-sm text-brand-navy">
            Onboarding Checklist & Status Review
          </h3>
          <p className="text-xs text-text-muted">
            Track setup progress of newly registered workspaces and push initial configuration baselines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {historyPageItem && (
            <button
              type="button"
              onClick={() => onPageChange(historyPageItem)}
              className="px-3.5 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default hover:bg-bg-white transition-default text-text-secondary flex items-center gap-1.5"
            >
              <History size={14} /> View History
            </button>
          )}
          {provisionPageItem && (
            <button
              type="button"
              onClick={() => onPageChange(provisionPageItem)}
              className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold flex items-center gap-1.5"
            >
              Deploy Baseline <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tenants.map((tenant) => {
          const isProvisioned = tenant.complianceBaselineStatus === "Provisioned";
          const isPending = tenant.complianceBaselineStatus === "Pending";
          
          return (
            <div
              key={tenant.id}
              className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-color-border-subtle pb-3">
                  <div className="flex items-center gap-2">
                    <Landmark className="text-brand-teal" size={18} />
                    <span className="font-display font-semibold text-sm text-brand-navy">
                      {tenant.name}
                    </span>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold border ${
                    tenant.status === "Active"
                      ? "bg-color-success-bg text-color-success border-color-success/15"
                      : tenant.status === "Onboarding"
                      ? "bg-color-warning-bg text-brand-gold border-brand-gold/15"
                      : "bg-color-error-bg text-color-danger border-color-danger/15"
                  }`}>
                    {tenant.status}
                  </span>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                    Workspace Onboarding Steps
                  </h4>
                  
                  <ul className="space-y-2.5">
                    <li className="flex items-center justify-between text-xs">
                      <span className="text-text-muted">1. Tenant Registry Creation</span>
                      {getStepIcon(true)}
                    </li>
                    <li className="flex items-center justify-between text-xs">
                      <span className="text-text-muted">2. Admin Email Confirmed</span>
                      {getStepIcon(true)}
                    </li>
                    <li className="flex items-center justify-between text-xs">
                      <span className="text-text-muted">3. Baseline Configuration Provisioned</span>
                      {getStepIcon(isProvisioned)}
                    </li>
                    <li className="flex items-center justify-between text-xs">
                      <span className="text-text-muted">4. Tenant User Ingestion</span>
                      {getStepIcon(isProvisioned)}
                    </li>
                  </ul>
                </div>
              </div>

              {!isProvisioned && (
                <div className="mt-6 pt-3 border-t border-color-border-subtle flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTenantId(tenant.id);
                      if (provisionPageItem) {
                        onPageChange(provisionPageItem);
                      }
                    }}
                    className="px-3 py-1.5 bg-brand-navy text-bg-white hover:opacity-90 rounded-radius-md text-xs font-bold transition-default"
                  >
                    {isPending ? "Resume Setup" : "Setup Baseline"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
