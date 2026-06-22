"use client";

import React, { useState } from "react";
import { Search, ShieldCheck, ShieldX, HelpCircle, Calendar, CalendarClock } from "lucide-react";
import { Competency, UserComplianceRecord } from "../../data/compliance";
import { UserRecord, Team, JobRole, Site } from "../../data/admin";
import AdminDrawer from "../admin/AdminDrawer";
import { todayIsoDate, addDaysIsoDate } from "../../utils/date";

let recordIdCounter = 0;
const generateRecordId = (): string => {
  recordIdCounter += 1;
  return `ucr-${recordIdCounter}`;
};


interface MatrixScreenProps {
  users: UserRecord[];
  competencies: Competency[];
  complianceRecords: UserComplianceRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  onUpdateComplianceRecord: (record: UserComplianceRecord) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function MatrixScreen({
  users,
  competencies,
  complianceRecords,
  teams,
  jobRoles,
  sites,
  onUpdateComplianceRecord,
  showToast
}: MatrixScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [jobRoleFilter, setJobRoleFilter] = useState("ALL");
  const [siteFilter, setSiteFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Selection state for manual record logging
  const [selectedCell, setSelectedCell] = useState<{
    user: UserRecord;
    competency: Competency;
    record: UserComplianceRecord | null;
  } | null>(null);

  // Form State for edit compliance
  const [formData, setFormData] = useState({
    status: "UNKNOWN" as UserComplianceRecord["status"],
    completionDate: "",
    expiryDate: ""
  });

  // Filter Active Competencies
  const activeCompetencies = competencies.filter((c) => c.status === "Active");

  // Helper to find compliance record
  const getComplianceRecord = (userId: string, competencyId: string): UserComplianceRecord | null => {
    return complianceRecords.find((r) => r.userId === userId && r.competencyId === competencyId) || null;
  };

  // Helper to determine status for filters
  const getUserOverallStatus = (user: UserRecord): UserComplianceRecord["status"] => {
    const records = complianceRecords.filter((r) => r.userId === user.id);
    if (records.length === 0) return "UNKNOWN";
    if (records.some((r) => r.status === "LAPSED")) return "LAPSED";
    if (records.some((r) => r.status === "LAPSING")) return "LAPSING";
    if (records.some((r) => r.status === "COMPLIANT")) return "COMPLIANT";
    return "UNKNOWN";
  };

  // Filter users
  const filteredUsers = users
    .filter((u) => {
      // Exclude deactivated/inactive users if we want to focus on active compliance
      if (u.status === "Deactivated") return false;

      const matchSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchTeam = teamFilter === "ALL" || u.teamId === teamFilter;
      const matchJobRole = jobRoleFilter === "ALL" || u.jobRoleId === jobRoleFilter;
      const matchSite = siteFilter === "ALL" || u.siteId === siteFilter;
      
      const overallStatus = getUserOverallStatus(u);
      const matchStatus = statusFilter === "ALL" || overallStatus === statusFilter;

      return matchSearch && matchTeam && matchJobRole && matchSite && matchStatus;
    });

  // Open Cell log form
  const handleCellClick = (user: UserRecord, competency: Competency) => {
    const record = getComplianceRecord(user.id, competency.id);
    setSelectedCell({ user, competency, record });
    setFormData({
      status: record ? record.status : "UNKNOWN",
      completionDate: record?.completionDate || todayIsoDate(),
      expiryDate: record?.expiryDate || addDaysIsoDate(365)
    });
  };

  const handleSaveCompliance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell) return;

    const recordId = selectedCell.record ? selectedCell.record.id : generateRecordId();
    const updatedRecord: UserComplianceRecord = {
      id: recordId,
      userId: selectedCell.user.id,
      competencyId: selectedCell.competency.id,
      status: formData.status,
      completionDate: formData.status === "UNKNOWN" ? null : formData.completionDate,
      expiryDate: formData.status === "UNKNOWN" ? null : formData.expiryDate
    };

    onUpdateComplianceRecord(updatedRecord);
    showToast("success", `Updated compliance status for ${selectedCell.user.name} - ${selectedCell.competency.code}`);
    setSelectedCell(null);
  };

  const renderCellBadge = (status: UserComplianceRecord["status"]) => {
    switch (status) {
      case "COMPLIANT":
        return (
          <div className="flex flex-col items-center justify-center p-2 bg-color-success-bg text-color-success rounded-radius-sm border border-color-success/20 cursor-pointer hover:bg-color-success/10 transition-default">
            <ShieldCheck size={18} />
            <span className="text-[9px] font-bold mt-0.5">Compliant</span>
          </div>
        );
      case "LAPSING":
        return (
          <div className="flex flex-col items-center justify-center p-2 bg-color-warning-bg text-brand-gold rounded-radius-sm border border-color-warning/20 cursor-pointer hover:bg-color-warning/10 transition-default">
            <CalendarClock size={18} />
            <span className="text-[9px] font-bold mt-0.5">Expiring</span>
          </div>
        );
      case "LAPSED":
        return (
          <div className="flex flex-col items-center justify-center p-2 bg-color-danger-bg text-color-danger rounded-radius-sm border border-color-danger/20 cursor-pointer hover:bg-color-danger/10 transition-default">
            <ShieldX size={18} />
            <span className="text-[9px] font-bold mt-0.5">Expired</span>
          </div>
        );
      case "UNKNOWN":
      default:
        return (
          <div className="flex flex-col items-center justify-center p-2 bg-color-unknown-bg text-color-unknown rounded-radius-sm border border-color-unknown/20 cursor-pointer hover:bg-color-unknown/10 transition-default">
            <HelpCircle size={18} />
            <span className="text-[9px] font-bold mt-0.5">Untrained</span>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Legend Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <h3 className="text-xs font-bold text-brand-navy mb-3 uppercase tracking-wider">Compliance Matrix Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-color-success-bg text-color-success rounded-radius-sm border border-color-success/20">
              <ShieldCheck size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-navy">Compliant</p>
              <p className="text-[10px] text-text-muted">Requirements met & certificate is active</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-color-warning-bg text-brand-gold rounded-radius-sm border border-color-warning/20">
              <CalendarClock size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-navy">Expiring / Lapsing</p>
              <p className="text-[10px] text-text-muted">Inside the warning notification window</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-color-danger-bg text-color-danger rounded-radius-sm border border-color-danger/20">
              <ShieldX size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-navy">Expired / Lapsed</p>
              <p className="text-[10px] text-text-muted">Certificate validity expired or retraining required</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-color-unknown-bg text-color-unknown rounded-radius-sm border border-color-unknown/20">
              <HelpCircle size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-navy">Untrained / Unknown</p>
              <p className="text-[10px] text-text-muted">No completion records found in database</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and search controls */}
      <div className="card-hover flex flex-col gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <h3 className="text-xs font-bold text-brand-navy uppercase tracking-wider">Matrix Filters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative col-span-1 lg:col-span-1">
            <input
              type="text"
              placeholder="Search learner name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
            />
            <Search size={14} className="absolute left-3 top-3.5 text-text-muted" />
          </div>

          {/* Team Filter */}
          <div>
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Job role filter */}
          <div>
            <select
              value={jobRoleFilter}
              onChange={(e) => setJobRoleFilter(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Job Roles</option>
              {jobRoles.map((jobRole) => (
                <option key={jobRole.id} value={jobRole.id}>{jobRole.title}</option>
              ))}
            </select>
          </div>

          {/* Site filter */}
          <div>
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>{site.name}</option>
              ))}
            </select>
          </div>

          {/* Overall Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Compliance Levels</option>
              <option value="COMPLIANT">Fully Compliant</option>
              <option value="LAPSING">Action Required (Lapsing)</option>
              <option value="LAPSED">Non-Compliant (Expired)</option>
              <option value="UNKNOWN">Not Commenced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dense Compliance Grid Matrix */}
      <div className="card-hover w-full bg-bg-white border border-color-border-subtle rounded-radius-md shadow-md overflow-hidden flex flex-col">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-bg-surface border-b border-color-border-default">
                <th className="p-4 font-bold text-text-primary uppercase tracking-wide min-w-[200px] sticky left-0 bg-bg-surface z-10 border-r border-color-border-subtle">
                  Learner Name / Employee ID
                </th>
                {activeCompetencies.map((comp) => (
                  <th key={comp.id} className="p-3 text-center min-w-[120px] border-r border-color-border-subtle">
                    <div className="font-mono font-bold text-brand-navy">{comp.code}</div>
                    <div className="text-[10px] text-text-secondary mt-0.5 truncate max-w-[120px]" title={comp.name}>
                      {comp.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-color-border-subtle">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, idx) => {
                  const userTeam = teams.find((t) => t.id === user.teamId)?.name || "No Team";
                  const userJobRole = jobRoles.find((jobRole) => jobRole.id === user.jobRoleId)?.title || "Learner";

                  return (
                    <tr key={user.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle/50 transition-default`}>
                      {/* Learner metadata cell (sticky left to prevent scrolling out of viewport) */}
                      <td className="p-4 sticky left-0 z-10 border-r border-color-border-subtle shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] bg-inherit">
                        <div className="font-semibold text-brand-navy text-sm">{user.name}</div>
                        <div className="text-[10px] text-text-muted mt-0.5">
                          {user.id} &bull; {userJobRole} ({userTeam})
                        </div>
                      </td>

                      {/* Competency Cells */}
                      {activeCompetencies.map((comp) => {
                        const rec = getComplianceRecord(user.id, comp.id);
                        const status = rec ? rec.status : "UNKNOWN";

                        return (
                          <td
                            key={comp.id}
                            onClick={() => handleCellClick(user, comp)}
                            className="p-2 text-center border-r border-color-border-subtle"
                            title={`Click to log/edit compliance for ${user.name}`}
                          >
                            {renderCellBadge(status)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={activeCompetencies.length + 1} className="p-8 text-center text-text-muted">
                    No workforce members found matching selected parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Status Editor Drawer */}
      <AdminDrawer
        isOpen={!!selectedCell}
        onClose={() => setSelectedCell(null)}
        title="Override Compliance Record"
      >
        {selectedCell && (
          <form onSubmit={handleSaveCompliance} className="space-y-5">
            {/* Context Info */}
            <div className="bg-bg-surface p-4 rounded-radius-sm space-y-2 border border-color-border-subtle">
              <div>
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">Employee</span>
                <span className="text-sm font-bold text-brand-navy">{selectedCell.user.name} ({selectedCell.user.id})</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">Competency Requirement</span>
                <span className="text-sm font-bold text-brand-navy">
                  <code className="text-xs bg-bg-white border border-color-border-default px-1.5 py-0.5 rounded text-color-secondary me-1.5 font-mono">
                    {selectedCell.competency.code}
                  </code>
                  {selectedCell.competency.name}
                </span>
              </div>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Compliance Status <span className="text-color-danger">*</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as UserComplianceRecord["status"] })}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
              >
                <option value="UNKNOWN">Not Commenced / Untrained (No Record)</option>
                <option value="COMPLIANT">Compliant (Satisfied & Active)</option>
                <option value="LAPSING">Lapsing (Approaching Expiration Window)</option>
                <option value="LAPSED">Lapsed (Expired Certification)</option>
              </select>
            </div>

            {/* Dates conditional on not UNKNOWN */}
            {formData.status !== "UNKNOWN" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1">
                    <Calendar size={13} /> Completion Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.completionDate}
                    onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                    className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1">
                    <CalendarClock size={13} /> Expiration Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                  />
                </div>
              </div>
            )}

            {/* Submit Actions */}
            <div className="pt-4 border-t border-color-border-subtle flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className="px-4 py-2 text-sm font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default font-bold"
              >
                Log Status Override
              </button>
            </div>
          </form>
        )}
      </AdminDrawer>
    </div>
  );
}
