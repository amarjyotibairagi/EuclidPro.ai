"use client";
import React from "react";
import { Users, CheckSquare, Award, Clock, ArrowRight, ShieldCheck } from "lucide-react";
import { UserRecord } from "../../data/admin";
import { UserComplianceRecord } from "../../data/compliance";
import { NavItem } from "../../types/navigation";

interface ManagerDashboardScreenProps {
  users: UserRecord[];
  complianceRecords: UserComplianceRecord[];
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  verifyPageItem?: NavItem;
  matrixPageItem?: NavItem;
}

export default function ManagerDashboardScreen({
  users,
  complianceRecords,
  showToast,
  onPageChange,
  verifyPageItem,
  matrixPageItem
}: ManagerDashboardScreenProps) {
  
  // Stats calculations
  const totalTeamMembers = users.filter((u) => u.role === "LEARNER").length;
  const pendingVerifications = complianceRecords.filter((r) => r.status === "UNKNOWN").length;
  const expiredCount = complianceRecords.filter((r) => r.status === "LAPSED").length;
  const expiringCount = complianceRecords.filter((r) => r.status === "LAPSING").length;

  const activeCerts = complianceRecords.filter((r) => r.status === "COMPLIANT").length;
  const totalRecords = complianceRecords.length;
  const complianceRate = totalRecords > 0 ? Math.round((activeCerts / totalRecords) * 100) : 0;

  const handleActionClick = (item?: NavItem) => {
    if (item) {
      onPageChange(item);
    } else {
      showToast("info", "Navigating to relevant section...");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest block">
            Manager Control Panel
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Team Compliance Overview
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Monitor training completions, review uploaded competency evidence, and audit team site-compliance rates.
          </p>
        </div>

        {/* Overall Compliance */}
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10 shrink-0">
          <ShieldCheck className="text-brand-teal" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{complianceRate}%</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Total Team Compliance
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Team Size */}
        <button
          type="button"
          onClick={() => handleActionClick(matrixPageItem)}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Active Learners</span>
            <Users className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {totalTeamMembers} members
            </div>
            <p className="text-[10px] text-text-muted">
              View competency matrix
            </p>
          </div>
        </button>

        {/* Pending Verifications */}
        <button
          type="button"
          onClick={() => handleActionClick(verifyPageItem)}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Pending Reviews</span>
            <CheckSquare className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {pendingVerifications} records
            </div>
            <p className="text-[10px] text-text-muted">
              Open verification queue
            </p>
          </div>
        </button>

        {/* Expired / Lapsed */}
        <button
          type="button"
          onClick={() => handleActionClick(verifyPageItem)}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Lapsed (Expired)</span>
            <Award className="text-color-danger" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {expiredCount} records
            </div>
            <p className="text-[10px] text-text-muted">
              Audit expired items
            </p>
          </div>
        </button>

        {/* Expiring Soon */}
        <button
          type="button"
          onClick={() => handleActionClick(verifyPageItem)}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Expiring (30 days)</span>
            <Clock className="text-brand-gold" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {expiringCount} records
            </div>
            <p className="text-[10px] text-text-muted">
              Review warnings queue
            </p>
          </div>
        </button>

      </div>

      {/* Quick Links section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Verification Checklist */}
        <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy border-b border-color-border-subtle pb-1">
            Compliance Checklist Tasks
          </h4>
          <div className="space-y-3 text-xs text-text-secondary">
            <div className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-0.5 rounded text-brand-teal focus:ring-brand-teal" defaultChecked />
              <span>Verify outstanding safety training certifications</span>
            </div>
            <div className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-0.5 rounded text-brand-teal focus:ring-brand-teal" defaultChecked />
              <span>Review audit reports for the North Campus site</span>
            </div>
            <div className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-0.5 rounded text-brand-teal focus:ring-brand-teal" />
              <span>Inspect newly uploaded regulatory compliance logs</span>
            </div>
            <div className="flex items-start gap-2.5">
              <input type="checkbox" className="mt-0.5 rounded text-brand-teal focus:ring-brand-teal" />
              <span>Renew expiring frontline operator site clearances</span>
            </div>
          </div>
        </div>

        {/* Operational Guidelines */}
        <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy border-b border-color-border-subtle pb-1">
            Manager Review Guidelines
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            When reviewing uploaded competency credentials, ensure that the certificate issuer, completion date, and validity duration align with current site regulations. Under no circumstances should non-compliant team members be allowed past secure boundaries.
          </p>
          <button
            type="button"
            onClick={() => handleActionClick(verifyPageItem)}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-teal hover:underline transition-default pt-1"
          >
            Go to Verification Queue <ArrowRight size={12} />
          </button>
        </div>

      </div>

    </div>
  );
}
