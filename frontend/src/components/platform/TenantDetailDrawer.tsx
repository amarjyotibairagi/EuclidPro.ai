"use client";
import React from "react";
import AdminDrawer from "../admin/AdminDrawer";
import { TenantRecord } from "../../data/platform";
import { Calendar, Globe, Mail, Landmark, ShieldCheck } from "lucide-react";

interface TenantDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  tenant: TenantRecord | null;
}

export default function TenantDetailDrawer({
  isOpen,
  onClose,
  tenant
}: TenantDetailDrawerProps) {
  if (!tenant) return null;

  const getStatusBadge = (status: TenantRecord["status"]) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Active
          </span>
        );
      case "Onboarding":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-warning-bg text-brand-gold border border-brand-gold/15">
            Onboarding
          </span>
        );
      case "Suspended":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            Suspended
          </span>
        );
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Tenant Detail Profile">
      <div className="space-y-6">
        
        {/* Header Summary */}
        <div className="bg-bg-surface border border-color-border-subtle p-5 rounded-radius-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted font-bold font-mono">
              ID: {tenant.id}
            </span>
            {getStatusBadge(tenant.status)}
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-brand-navy">
              {tenant.name}
            </h3>
            <p className="text-xs text-text-muted mt-0.5 font-bold">
              {tenant.industry}
            </p>
          </div>
        </div>

        {/* Detailed Fields */}
        <div className="space-y-4">
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            System Metadata
          </h4>
          
          <div className="space-y-3 text-xs text-text-secondary">
            
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-brand-teal" />
              <span>Admin Email: <strong className="text-brand-navy">{tenant.adminEmail}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <Globe size={14} className="text-brand-teal" />
              <span>Locale: <strong className="text-brand-navy">{tenant.primaryLocale}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-brand-teal" />
              <span>Created Date: <strong className="text-brand-navy">{tenant.createdAt}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <Landmark size={14} className="text-brand-teal" />
              <span>Industry: <strong className="text-brand-navy">{tenant.industry}</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-brand-teal" />
              <span>Compliance Seed Status: <strong className="text-brand-navy">{tenant.complianceBaselineStatus}</strong></span>
            </div>

          </div>
        </div>

        {/* Impersonation shortcut */}
        <div className="pt-4 border-t border-color-border-subtle">
          <p className="text-[11px] text-text-muted mb-2">
            Need to troubleshoot this workspace directly? Start an impersonation session from the Impersonation console.
          </p>
        </div>

      </div>
    </AdminDrawer>
  );
}
