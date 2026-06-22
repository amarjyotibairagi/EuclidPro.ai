"use client";

import React, { useState } from "react";
import { Upload, ArrowRight, ArrowLeft, Check, FileText, Database } from "lucide-react";
import { UserRecord, Site, WorkArea, Team } from "../../data/admin";

interface CsvImportWizardProps {
  onImportUsers: (newUsers: UserRecord[]) => void;
  sites: Site[];
  workAreas: WorkArea[];
  teams: Team[];
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToUsers: () => void;
}

export default function CsvImportWizard({
  onImportUsers,
  sites,
  workAreas,
  teams,
  showToast,
  onRedirectToUsers
}: CsvImportWizardProps) {
  const [step, setStep] = useState(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  
  // Mapping state
  const [mappings, setMappings] = useState({
    id: "Employee ID",
    name: "Name",
    email: "Email",
    role: "Role"
  });

  // Mock parsed CSV data (5 records)
  const mockCsvRecords = [
    { "Employee ID": "EMP-501", Name: "TRAINEE 501", Email: "trainee.501@euclidpro.local", Role: "LEARNER" },
    { "Employee ID": "EMP-502", Name: "TRAINEE 502", Email: "trainee.502@euclidpro.local", Role: "LEARNER" },
    { "Employee ID": "EMP-503", Name: "TENANT MANAGER 501", Email: "tenant.manager.501@euclidpro.local", Role: "ASSESSOR_MANAGER" },
    { "Employee ID": "EMP-504", Name: "TRAINEE 504", Email: "trainee.504@euclidpro.local", Role: "LEARNER" },
    { "Employee ID": "EMP-505", Name: "CONTENT AUTHOR 501", Email: "content.author.501@euclidpro.local", Role: "AUTHOR" }
  ];

  // Simulated File Upload
  const handleSimulateUpload = () => {
    setFileName("euclid_workforce_import_v1.csv");
    setCsvHeaders(["Employee ID", "Name", "Email", "Role", "Job Role Code", "Primary Site", "Team Code"]);
    showToast("success", "CSV file uploaded and parsed successfully.");
    setStep(2);
  };

  const handleConfirmImport = () => {
    // Construct real in-memory user objects from the mapped CSV data
    const newUsers: UserRecord[] = mockCsvRecords.map((rec, index) => {
      // Map columns based on mappings
      const idVal = rec[mappings.id as keyof typeof rec] || `EMP-MOCK-${index}`;
      const nameVal = rec[mappings.name as keyof typeof rec] || "Unknown Learner";
      const emailVal = rec[mappings.email as keyof typeof rec] || "unknown@euclidpro.local";
      const roleVal = (rec[mappings.role as keyof typeof rec] || "LEARNER") as UserRecord["role"];

      return {
        id: idVal,
        name: nameVal,
        email: emailVal,
        role: roleVal,
        status: "Active", // Mapped users are activated instantly on import
        siteId: sites[index % sites.length]?.id || "",
        workAreaId: workAreas[index % workAreas.length]?.id || "",
        teamId: teams[index % teams.length]?.id || "",
        jobRoleId: "jr-1", // Defaults to Frontline Operator job role
        dateCreated: new Date().toISOString().split("T")[0]
      };
    });

    onImportUsers(newUsers);
    showToast("success", `Successfully imported ${newUsers.length} user records from CSV!`);
    
    // Reset wizard
    setStep(1);
    setFileName(null);
    setCsvHeaders([]);
    
    // Redirect to Users tab
    onRedirectToUsers();
  };

  return (
    <div className="card-hover bg-bg-white border border-color-border-subtle rounded-radius-md shadow-md p-6 max-w-3xl mx-auto">
      {/* Wizard Steps indicator */}
      <div className="mb-8 flex items-center justify-between">
        {[
          { num: 1, label: "Upload CSV" },
          { num: 2, label: "Map Columns" },
          { num: 3, label: "Review & Import" }
        ].map((s) => (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-radius-full font-display font-bold flex items-center justify-center text-xs transition-default ${
                  step === s.num
                    ? "bg-brand-gold text-brand-navy ring-2 ring-brand-glow"
                    : step > s.num
                    ? "bg-color-success text-text-inverse"
                    : "bg-bg-subtle text-text-muted border border-color-border-default"
                }`}
              >
                {step > s.num ? <Check size={14} /> : s.num}
              </div>
              <span
                className={`text-xs font-semibold ${
                  step === s.num ? "text-brand-navy" : "text-text-muted"
                }`}
              >
                {s.label}
              </span>
            </div>
            {s.num < 3 && <div className="flex-1 h-0.5 bg-color-border-subtle mx-4 hidden sm:block" />}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: UPLOAD CSV */}
      {step === 1 && (
        <div className="space-y-6 text-center py-6">
          <div className="max-w-md mx-auto border-2 border-dashed border-color-border-default hover:border-brand-teal rounded-radius-lg p-8 transition-default bg-bg-surface flex flex-col items-center justify-center">
            <Upload size={40} className="text-brand-teal mb-4" />
            <h4 className="font-display font-semibold text-sm text-brand-navy mb-1.5">
              Drag and drop your CSV file here
            </h4>
            <p className="text-xs text-text-muted mb-6">
              Only standard comma-separated files (.csv) are supported. Max file size 10MB.
            </p>
            
            <button
              onClick={handleSimulateUpload}
              className="px-4 py-2.5 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold transition-default"
            >
              Select Mock CSV File
            </button>
          </div>
          <div className="text-xs text-text-muted max-w-sm mx-auto">
            Tip: You can use a file with columns like <code className="font-mono text-brand-navy">Employee ID</code>, <code className="font-mono text-brand-navy">Name</code>, <code className="font-mono text-brand-navy">Email</code>, and <code className="font-mono text-brand-navy">Role</code>.
          </div>
        </div>
      )}

      {/* STEP 2: MAP COLUMNS */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle flex items-center gap-3">
            <FileText className="text-brand-teal shrink-0" size={24} />
            <div>
              <p className="text-xs font-bold text-brand-navy">{fileName}</p>
              <p className="text-[10px] text-text-muted">Detected {csvHeaders.length} headers inside file</p>
            </div>
          </div>

          <div className="card-hover border border-color-border-subtle rounded-radius-md bg-bg-white overflow-hidden">
            <div className="px-4 py-3 bg-bg-surface border-b border-color-border-subtle flex items-center justify-between text-xs font-bold text-text-secondary uppercase">
              <span className="flex items-center gap-1.5"><Database size={14} /> Database Field</span>
              <span>CSV Header Column</span>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} className="p-4 space-y-4">
              {[
                { key: "id", label: "Employee ID *", default: "Employee ID" },
                { key: "name", label: "Full Name *", default: "Name" },
                { key: "email", label: "Email Address *", default: "Email" },
                { key: "role", label: "User Role", default: "Role" }
              ].map((field) => (
                <div key={field.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-color-border-subtle pb-3 last:border-b-0 last:pb-0">
                  <span className="text-xs font-bold text-brand-navy">{field.label}</span>
                  <select
                    value={mappings[field.key as keyof typeof mappings]}
                    onChange={(e) => setMappings({ ...mappings, [field.key]: e.target.value })}
                    className="w-full sm:w-64 h-9 px-2 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                  >
                    {csvHeaders.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              ))}
              
              {/* Actions */}
              <div className="pt-4 border-t border-color-border-subtle flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-xs font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default flex items-center gap-1.5"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default font-bold flex items-center gap-1.5"
                >
                  Next: Review <ArrowRight size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & IMPORT */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h4 className="font-display font-semibold text-sm text-brand-navy mb-1.5">
              Review Parsed Workforce Records
            </h4>
            <p className="text-xs text-text-muted">
              The following 5 user records are mapped and ready to be imported. Existing duplicates will be skipped.
            </p>
          </div>

          {/* Preview Table */}
          <div className="card-hover border border-color-border-subtle rounded-radius-md overflow-hidden bg-bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-bg-surface border-b border-color-border-subtle font-semibold text-text-secondary">
                  <th className="p-3">Employee ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-color-border-subtle">
                {mockCsvRecords.map((r, rIdx) => (
                  <tr key={rIdx} className="hover:bg-bg-surface transition-default">
                    <td className="p-3 font-mono font-bold text-brand-navy">{r["Employee ID"]}</td>
                    <td className="p-3 font-semibold text-brand-navy">{r.Name}</td>
                    <td className="p-3 text-text-muted">{r.Email}</td>
                    <td className="p-3 text-brand-teal font-medium">{r.Role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Import Actions */}
          <div className="pt-4 border-t border-color-border-subtle flex items-center justify-between">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 text-xs font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default flex items-center gap-1.5"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <button
              onClick={handleConfirmImport}
              className="px-5 py-2.5 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default font-bold flex items-center gap-1.5"
            >
              Confirm & Import Users
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
