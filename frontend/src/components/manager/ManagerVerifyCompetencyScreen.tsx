"use client";
import React, { useState } from "react";
import { CheckSquare, Filter, ShieldCheck, ShieldAlert, FileText, Calendar, Search } from "lucide-react";
import { UserRecord, Site, JobRole, Team } from "../../data/admin";
import { Competency, UserComplianceRecord } from "../../data/compliance";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import AdminDrawer from "../admin/AdminDrawer";

interface ManagerVerifyCompetencyScreenProps {
  users: UserRecord[];
  competencies: Competency[];
  complianceRecords: UserComplianceRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  onUpdateComplianceRecord: (record: UserComplianceRecord) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ManagerVerifyCompetencyScreen({
  users,
  competencies,
  complianceRecords,
  teams,
  jobRoles,
  sites,
  onUpdateComplianceRecord,
  showToast
}: ManagerVerifyCompetencyScreenProps) {
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [selectedJobRoleId, setSelectedJobRoleId] = useState("");
  const [selectedCompetencyId, setSelectedCompetencyId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [activeRecord, setActiveRecord] = useState<UserComplianceRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Drawer form states
  const [formStatus, setFormStatus] = useState<UserComplianceRecord["status"]>("COMPLIANT");
  const [formExpiryDate, setFormExpiryDate] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const getStatusColor = (status: UserComplianceRecord["status"]) => {
    switch (status) {
      case "COMPLIANT":
        return "bg-color-success-bg text-color-success border-color-success/15";
      case "LAPSING":
        return "bg-color-warning-bg text-brand-gold border-brand-gold/15";
      case "LAPSED":
        return "bg-color-error-bg text-color-danger border-color-danger/15";
      default:
        return "bg-bg-subtle text-text-muted border-color-border-default";
    }
  };

  const handleOpenVerify = (record: UserComplianceRecord) => {
    setActiveRecord(record);
    setFormStatus(record.status);
    setFormExpiryDate(record.expiryDate || "");
    setFormNotes("");
    setIsDrawerOpen(true);
  };

  const handleApprove = () => {
    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
    const expiry = oneYearLater.toISOString().split("T")[0];

    setFormStatus("COMPLIANT");
    setFormExpiryDate(expiry);
    showToast("success", "Competency status updated to Compliant (1 Year Validity).");
  };

  const handleMarkExpired = () => {
    setFormStatus("LAPSED");
    setFormExpiryDate(new Date().toISOString().split("T")[0]);
    showToast("warning", "Competency status set to Lapsed.");
  };

  const handleRequestEvidence = () => {
    if (activeRecord) {
      const user = users.find((u) => u.id === activeRecord.userId);
      const comp = competencies.find((c) => c.id === activeRecord.competencyId);
      showToast("info", `Verification evidence request dispatched to ${user?.name || "learner"} for "${comp?.name || "competency"}".`);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord) return;

    const today = new Date().toISOString().split("T")[0];

    const updatedRecord: UserComplianceRecord = {
      ...activeRecord,
      status: formStatus,
      expiryDate: formExpiryDate || null,
      completionDate: formStatus === "COMPLIANT" ? today : activeRecord.completionDate
    };

    onUpdateComplianceRecord(updatedRecord);
    showToast("success", "Competency verification and review logs saved.");
    setIsDrawerOpen(false);
  };

  // Build display list
  const displayRecords = complianceRecords.map((rec) => {
    const user = users.find((u) => u.id === rec.userId) || null;
    const comp = competencies.find((c) => c.id === rec.competencyId) || null;
    const site = user ? sites.find((s) => s.id === user.siteId) || null : null;
    const team = user ? teams.find((t) => t.id === user.teamId) || null : null;
    const jobRole = user ? jobRoles.find((jr) => jr.id === user.jobRoleId) || null : null;

    return {
      record: rec,
      user,
      comp,
      site,
      team,
      jobRole
    };
  });

  // Filter list
  const filteredRecords = displayRecords.filter((item) => {
    if (selectedSiteId && item.user?.siteId !== selectedSiteId) return false;
    if (selectedTeamId && item.user?.teamId !== selectedTeamId) return false;
    if (selectedJobRoleId && item.user?.jobRoleId !== selectedJobRoleId) return false;
    if (selectedCompetencyId && item.record.competencyId !== selectedCompetencyId) return false;
    if (selectedStatus && item.record.status !== selectedStatus) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const userName = item.user?.name.toLowerCase() || "";
      const userEmail = item.user?.email.toLowerCase() || "";
      const compName = item.comp?.name.toLowerCase() || "";
      if (!userName.includes(q) && !userEmail.includes(q) && !compName.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const headers: TableHeader[] = [
    { key: "learner", label: "Learner / Employee" },
    { key: "competency", label: "Competency Requirement" },
    { key: "boundary", label: "Site & Team" },
    { key: "validity", label: "Validity Period" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const activeUser = activeRecord ? users.find((u) => u.id === activeRecord.userId) : null;
  const activeComp = activeRecord ? competencies.find((c) => c.id === activeRecord.competencyId) : null;

  return (
    <div className="space-y-6">
      
      {/* Introduction Banner */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
          <CheckSquare className="text-brand-teal" size={18} />
          Competency Verification Queue
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          Evaluate workforce competency evidence logs, authorize credentials, and dispatch renewal requests. Expiring or lapsed authorizations are highlighted below to prioritize compliance reviews.
        </p>
      </div>

      {/* Filter and Search controls */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-brand-navy uppercase border-b border-color-border-subtle pb-1">
          <Filter size={14} /> Filter Queue Records
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label htmlFor="filter-site" className="text-[9px] font-bold text-text-secondary uppercase block mb-1">Site</label>
            <select
              id="filter-site"
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="w-full h-9 px-2 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal"
            >
              <option value="">All Sites</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-team" className="text-[9px] font-bold text-text-secondary uppercase block mb-1">Team</label>
            <select
              id="filter-team"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-full h-9 px-2 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal"
            >
              <option value="">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-role" className="text-[9px] font-bold text-text-secondary uppercase block mb-1">Job Role</label>
            <select
              id="filter-role"
              value={selectedJobRoleId}
              onChange={(e) => setSelectedJobRoleId(e.target.value)}
              className="w-full h-9 px-2 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal"
            >
              <option value="">All Roles</option>
              {jobRoles.map((jr) => (
                <option key={jr.id} value={jr.id}>{jr.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-comp" className="text-[9px] font-bold text-text-secondary uppercase block mb-1">Competency</label>
            <select
              id="filter-comp"
              value={selectedCompetencyId}
              onChange={(e) => setSelectedCompetencyId(e.target.value)}
              className="w-full h-9 px-2 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal"
            >
              <option value="">All Competencies</option>
              {competencies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="text-[9px] font-bold text-text-secondary uppercase block mb-1">Status</label>
            <select
              id="filter-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-9 px-2 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal"
            >
              <option value="">All Statuses</option>
              <option value="COMPLIANT">Compliant</option>
              <option value="LAPSING">Expiring Soon</option>
              <option value="LAPSED">Lapsed (Expired)</option>
              <option value="UNKNOWN">Pending / Unknown</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search by learner name, email, or competency..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      {/* Main Table */}
      <AdminTable
        headers={headers}
        data={filteredRecords}
        emptyMessage="No pending verifications match the selected criteria."
        renderRow={(item) => (
          <tr key={item.record.id} className="hover:bg-bg-subtle/40 transition-default">
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs md:text-sm">
                  {item.user?.name || "Unknown Learner"}
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  {item.user?.email || ""}
                </span>
              </div>
            </td>
            <td className="p-4">
              <div>
                <span className="font-semibold text-brand-navy block text-xs">
                  {item.comp?.name || "Unknown Requirement"}
                </span>
                <span className="text-[9px] uppercase font-bold text-text-muted mt-0.5">
                  Code: {item.comp?.code || ""}
                </span>
              </div>
            </td>
            <td className="p-4 text-xs text-text-secondary">
              <div>
                <span className="block font-bold">{item.site?.name || "No Site"}</span>
                <span className="block mt-0.5 text-text-muted">{item.team?.name || "No Team"}</span>
              </div>
            </td>
            <td className="p-4 text-xs text-text-secondary">
              <div>
                {item.record.expiryDate ? (
                  <>
                    <span className="block">Expires: <strong className="text-brand-navy">{item.record.expiryDate}</strong></span>
                    {item.record.status === "LAPSING" && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-brand-gold font-bold mt-0.5">
                        <ShieldAlert size={10} /> Expiring Soon
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-text-muted">No expiry logged</span>
                )}
              </div>
            </td>
            <td className="p-4">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold border ${getStatusColor(item.record.status)}`}>
                {item.record.status === "COMPLIANT" ? "Compliant" : item.record.status === "LAPSING" ? "Expiring" : item.record.status === "LAPSED" ? "Lapsed" : "Unknown"}
              </span>
            </td>
            <td className="p-4">
              <button
                type="button"
                onClick={() => handleOpenVerify(item.record)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold transition-default"
              >
                Verify Competency
              </button>
            </td>
          </tr>
        )}
      />

      {/* Verification Drawer */}
      <AdminDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Verify Competency Evidence"
      >
        {activeRecord && (
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Context Header */}
            <div className="bg-bg-surface border border-color-border-subtle p-4 rounded-radius-md space-y-3">
              <div>
                <span className="text-[10px] font-bold text-text-muted uppercase block">Learner</span>
                <span className="text-sm font-bold text-brand-navy">{activeUser?.name} ({activeUser?.id})</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-text-muted uppercase block">Competency Requirement</span>
                <span className="text-xs font-bold text-brand-navy">{activeComp?.name}</span>
                <p className="text-[10px] text-text-muted mt-0.5 leading-normal">{activeComp?.description}</p>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-brand-navy uppercase block border-b border-color-border-subtle pb-1">
                Quick Verification Actions
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
                >
                  <ShieldCheck size={14} className="text-color-success" />
                  Approve Verification
                </button>
                <button
                  type="button"
                  onClick={handleMarkExpired}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
                >
                  <ShieldAlert size={14} className="text-color-danger" />
                  Mark Expired (Lapsed)
                </button>
              </div>
              <button
                type="button"
                onClick={handleRequestEvidence}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
              >
                <FileText size={14} className="text-brand-teal" />
                Request Evidence from Learner
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 pt-2">
              <span className="text-[10px] font-bold text-brand-navy uppercase block border-b border-color-border-subtle pb-1">
                Manual Override Parameters
              </span>

              <div>
                <label htmlFor="verify-status" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Compliance Status
                </label>
                <select
                  id="verify-status"
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as UserComplianceRecord["status"])}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                >
                  <option value="COMPLIANT">Compliant</option>
                  <option value="LAPSING">Expiring Soon</option>
                  <option value="LAPSED">Lapsed (Expired)</option>
                  <option value="UNKNOWN">Pending Verification / Unknown</option>
                </select>
              </div>

              <div>
                <label htmlFor="verify-expiry" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Certification Expiry Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 text-text-muted" size={16} />
                  <input
                    id="verify-expiry"
                    type="date"
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 bg-color-bg-input border border-color-border-default rounded text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="verify-notes" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                  Reviewer Notes / Evidence Log
                </label>
                <textarea
                  id="verify-notes"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={3}
                  placeholder="e.g. Scanned certificate copy verified. Training registry aligned."
                  className="w-full p-3 bg-color-bg-input border border-color-border-default rounded text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-color-border-subtle flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="px-4 py-2 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
              >
                Save Verification Details
              </button>
            </div>

          </form>
        )}
      </AdminDrawer>

    </div>
  );
}
