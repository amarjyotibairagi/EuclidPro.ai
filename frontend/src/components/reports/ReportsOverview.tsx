"use client";

import React from "react";
import { FileText, CheckCircle2, Clock, HardDrive, ArrowUpRight, BookOpen } from "lucide-react";
import { GeneratedReport } from "../../data/reports";

interface ReportsOverviewProps {
  reports: GeneratedReport[];
  onTabChange: (tab: string) => void;
}

export default function ReportsOverview({
  reports,
  onTabChange
}: ReportsOverviewProps) {
  
  const totalReportsCount = reports.length;
  const completedCount = reports.filter((r) => r.status === "Completed").length;
  const pendingCount = reports.filter((r) => r.status === "Pending").length;
  
  // Calculate simulated storage footprint
  const totalStorage = "19.6 MB"; // Seeds summary + simulated adds

  return (
    <div className="space-y-6">
      
      {/* Banner Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest">
            Module Overview
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Compliance & Audit Reporting
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Compile certification stats, review audit trail documents, and generate custom spreadsheets to prepare for audits.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10">
          <FileText className="text-brand-teal" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{totalReportsCount}</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Total Compiled Files
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Generated */}
        <button
          onClick={() => onTabChange("history")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">All Compiled</span>
            <FileText className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {totalReportsCount}
              <ArrowUpRight size={16} className="text-brand-teal" />
            </div>
            <p className="text-[10px] text-text-muted">
              View generated history archive
            </p>
          </div>
        </button>

        {/* Completed */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Ready for Download</span>
            <CheckCircle2 className="text-color-success" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {completedCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Available instantly
            </p>
          </div>
        </div>

        {/* Pending */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Compiling Queue</span>
            <Clock className="text-brand-gold animate-spin" size={20} style={{ animationDuration: "3s" }} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {pendingCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Simulating compilation
            </p>
          </div>
        </div>

        {/* Disk Space */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Storage Used</span>
            <HardDrive className="text-brand-navy" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {totalStorage}
            </div>
            <p className="text-[10px] text-text-muted">
              Encrypted cloud partition
            </p>
          </div>
        </div>

      </div>

      {/* Grid actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Category distribution */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Reports Category Distribution
          </h3>

          <div className="space-y-4">
            {[
              { label: "Compliance Summaries & Overdue Logs", count: reports.filter((r) => r.category === "Compliance").length, total: reports.length, color: "bg-brand-teal" },
              { label: "Assessment Queue & review Audits", count: reports.filter((r) => r.category === "Assessment").length, total: reports.length, color: "bg-brand-gold" },
              { label: "Audit Logs & Configurations History", count: reports.filter((r) => r.category === "Audit").length, total: reports.length, color: "bg-brand-navy" }
            ].map((cat, idx) => {
              const percentage = cat.total > 0 ? Math.round((cat.count / cat.total) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-brand-navy">{cat.label}</span>
                    <span className="text-text-muted">{cat.count} files ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-bg-subtle rounded-radius-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`h-full ${cat.color} transition-all duration-500`}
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
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5">
              Launch Setup
            </h3>
            <p className="text-xs text-text-muted mb-4 leading-normal">
              Select a certified report layout from the Catalog to compile system metrics.
            </p>
          </div>
          <button
            onClick={() => onTabChange("catalog")}
            className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5"
          >
            <BookOpen size={14} /> Open Report Catalog
          </button>
        </div>

      </div>

    </div>
  );
}
