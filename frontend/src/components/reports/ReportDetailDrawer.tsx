"use client";

import React, { useState } from "react";
import { ReportTemplate, GeneratedReport } from "../../data/reports";
import { Site } from "../../data/admin";
import AdminDrawer from "../admin/AdminDrawer";

interface ReportDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  template: ReportTemplate | null;
  sites: Site[];
  onGenerate: (newReport: GeneratedReport) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ReportDetailDrawer({
  isOpen,
  onClose,
  template,
  sites,
  onGenerate,
  showToast
}: ReportDetailDrawerProps) {
  const [format, setFormat] = useState<ReportTemplate["defaultFormat"]>("PDF");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-06-06");
  const [siteScope, setSiteScope] = useState("ALL");
  const [includeMetadata, setIncludeMetadata] = useState(true);

  if (!template) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newReport: GeneratedReport = {
      id: `gen-rep-${Date.now()}`,
      templateId: template.id,
      title: `${template.title} - ${siteScope === "ALL" ? "Global" : "Site Custom"}`,
      category: template.category,
      generatedDate: new Date().toISOString().split("T")[0],
      status: "Completed",
      ownerName: "Admin User",
      format,
      fileSize: `${(Math.random() * 3 + 0.5).toFixed(1)} MB`
    };

    onGenerate(newReport);
    showToast("success", `Report "${newReport.title}" generated successfully.`);
    onClose();
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Configure Report Parameters">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Info Card */}
        <div className="bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle space-y-2">
          <div>
            <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest">
              Report Category: {template.category}
            </span>
            <h3 className="font-display font-semibold text-sm text-brand-navy mt-0.5">
              {template.title}
            </h3>
            <p className="text-xs text-text-muted mt-1 leading-normal">
              {template.description}
            </p>
          </div>
        </div>

        {/* Configuration fields */}
        <div className="space-y-4">
          
          {/* Format selection */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Export Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as ReportTemplate["defaultFormat"])}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="PDF">PDF Document (.pdf)</option>
              <option value="CSV">CSV Spreadsheet (.csv)</option>
              <option value="Excel">MS Excel Workbook (.xlsx)</option>
            </select>
          </div>

          {/* Date range selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
          </div>

          {/* Scope selection */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Site Scope Filter
            </label>
            <select
              value={siteScope}
              onChange={(e) => setSiteScope(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Sites (Global Report)</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          {/* Include Metadata Switch */}
          <label className="flex items-start gap-3 p-3 border border-color-border-subtle rounded-radius-md bg-bg-surface cursor-pointer hover:bg-bg-subtle transition-default">
            <input
              type="checkbox"
              checked={includeMetadata}
              onChange={() => setIncludeMetadata(!includeMetadata)}
              className="mt-0.5 h-4 w-4 rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
            />
            <div className="text-xs">
              <span className="font-bold text-brand-navy block">Include Audit Signatures</span>
              <span className="text-text-muted mt-0.5 block leading-normal">
                Includes generated cryptographic validation hashes and issuer signatures to satisfy audit readiness parameters.
              </span>
            </div>
          </label>

        </div>

        {/* Buttons Panel */}
        <div className="border-t border-color-border-subtle pt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-color-border-default rounded-radius-md text-sm font-semibold text-text-secondary hover:bg-bg-subtle transition-default"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
          >
            Generate Report
          </button>
        </div>

      </form>
    </AdminDrawer>
  );
}
