"use client";
import React from "react";
import { Award, CheckCircle2, AlertTriangle, ShieldX, ArrowUpRight, ShieldAlert, Sparkles } from "lucide-react";
import { IssuedCertificate } from "../../data/certificates";

interface CertificatesOverviewProps {
  issuedCertificates: IssuedCertificate[];
  onTabChange: (tab: string) => void;
}

export default function CertificatesOverview({
  issuedCertificates,
  onTabChange
}: CertificatesOverviewProps) {
  const totalCount = issuedCertificates.length;
  const activeCount = issuedCertificates.filter((c) => c.status === "Active").length;
  const expiringCount = issuedCertificates.filter((c) => c.status === "Expiring").length;
  const expiredCount = issuedCertificates.filter((c) => c.status === "Expired").length;
  const revokedCount = issuedCertificates.filter((c) => c.status === "Revoked").length;

  // Calculate compliance rate (Active + Expiring as compliant, out of total non-revoked)
  const nonRevokedCount = totalCount - revokedCount;
  const compliantCount = activeCount + expiringCount;
  const complianceRate = nonRevokedCount > 0 ? Math.round((compliantCount / nonRevokedCount) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Banner Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-teal/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest flex items-center gap-1">
            <Sparkles size={12} /> Registry Analytics
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Certifications & Authenticity
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Track workforce credentials, monitor compliance windows, and conduct audits of issued verification tokens.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10">
          <Award className="text-brand-gold" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{totalCount}</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Issued Records
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Compliance Rate */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Compliance Rate</span>
            <CheckCircle2 className="text-color-success" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {complianceRate}%
            </div>
            <div className="w-full h-1.5 bg-bg-subtle rounded-radius-full overflow-hidden mt-1">
              <div
                style={{ width: `${complianceRate}%` }}
                className="h-full bg-color-success transition-all duration-500"
              />
            </div>
            <p className="text-[9px] text-text-muted">
              Active / non-revoked credentials
            </p>
          </div>
        </div>

        {/* Active Credentials */}
        <button
          onClick={() => onTabChange("registry")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Active</span>
            <Award className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {activeCount}
              <ArrowUpRight size={16} className="text-brand-teal" />
            </div>
            <p className="text-[10px] text-text-muted">
              Fully compliant records
            </p>
          </div>
        </button>

        {/* Expiring Soon */}
        <button
          onClick={() => onTabChange("registry")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Expiring Soon</span>
            <AlertTriangle className="text-brand-gold" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {expiringCount}
              {expiringCount > 0 && <span className="w-2 h-2 bg-brand-gold rounded-full animate-ping shrink-0" />}
            </div>
            <p className="text-[10px] text-text-muted">
              Within warning threshold
            </p>
          </div>
        </button>

        {/* Expired & Revoked */}
        <button
          onClick={() => onTabChange("registry")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Non-Compliant</span>
            <ShieldX className="text-color-danger" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {expiredCount + revokedCount}
            </div>
            <p className="text-[10px] text-text-muted">
              {expiredCount} expired, {revokedCount} revoked
            </p>
          </div>
        </button>

      </div>

      {/* Grid details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Status Distribution */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Certificate Status Distribution
          </h3>

          <div className="space-y-4">
            {[
              { label: "Active & Fully Compliant", count: activeCount, total: totalCount, color: "bg-brand-teal" },
              { label: "Expiring & Needs Attention", count: expiringCount, total: totalCount, color: "bg-brand-gold" },
              { label: "Expired / Validity Elapsed", count: expiredCount, total: totalCount, color: "bg-color-danger" },
              { label: "Revoked Records", count: revokedCount, total: totalCount, color: "bg-text-muted" }
            ].map((stat, idx) => {
              const percentage = stat.total > 0 ? Math.round((stat.count / stat.total) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-brand-navy">{stat.label}</span>
                    <span className="text-text-muted">{stat.count} ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-bg-subtle rounded-radius-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full ${stat.color} transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Launch Card */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1">
              <ShieldAlert size={16} className="text-brand-teal" /> Safety Auditing
            </h3>
            <p className="text-xs text-text-muted mb-4 leading-normal">
              Review credential layouts or audit verification codes directly in the registry view.
            </p>
          </div>
          <button
            onClick={() => onTabChange("templates")}
            className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default"
          >
            Open Layout Templates
          </button>
        </div>

      </div>

    </div>
  );
}
