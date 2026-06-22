"use client";

import React, { useEffect, useState } from "react";
import { Search, Eye, Plus, X } from "lucide-react";
import { ScheduledAssessment, AssessmentTemplate, Reviewer } from "../../data/assessments";
import { UserRecord, Site, JobRole } from "../../data/admin";
import AdminTable, { TableHeader } from "../admin/AdminTable";

interface ScheduledAssessmentsScreenProps {
  scheduled: ScheduledAssessment[];
  templates: AssessmentTemplate[];
  users: UserRecord[];
  reviewers: Reviewer[];
  sites: Site[];
  jobRoles: JobRole[];
  onOpenDetail: (asm: ScheduledAssessment) => void;
  onScheduleAssessment: (newAsm: ScheduledAssessment) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ScheduledAssessmentsScreen({
  scheduled,
  templates,
  users,
  reviewers,
  sites,
  jobRoles,
  onOpenDetail,
  onScheduleAssessment,
  showToast
}: ScheduledAssessmentsScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [siteFilter, setSiteFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  // Sorting
  const [sortKey, setSortKey] = useState("scheduledDate");
  const [sortAsc, setSortAsc] = useState(true);

  // Form states for scheduling
  const [templateId, setTemplateId] = useState(templates[0]?.id || "");
  const [learnerId, setLearnerId] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const learnerUsers = users.filter((u) => u.role === "LEARNER" && u.status !== "Deactivated");

  const handleOpenSchedule = () => {
    setTemplateId(templates[0]?.id || "");
    setLearnerId(learnerUsers[0]?.id || "");
    setReviewerId(reviewers[0]?.id || "");
    setScheduledDate(new Date().toISOString().split("T")[0]);
    setErrorMsg("");
    setIsScheduleOpen(true);
  };

  useEffect(() => {
    if (!isScheduleOpen) return;

    document.body.classList.add("overflow-hidden");
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsScheduleOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isScheduleOpen]);

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnerId) {
      setErrorMsg("Please select a learner.");
      return;
    }
    if (!scheduledDate) {
      setErrorMsg("Please select a date.");
      return;
    }

    const selectedTemp = templates.find((t) => t.id === templateId);
    const newAsm: ScheduledAssessment = {
      id: `asm-${Date.now()}`,
      templateId,
      learnerId,
      reviewerId: reviewerId || null,
      status: "Scheduled",
      scheduledDate,
      checklistResults: {}
    };

    onScheduleAssessment(newAsm);
    showToast("success", `Successfully scheduled assessment for ${selectedTemp?.title}.`);
    setIsScheduleOpen(false);
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  // Resolve filters
  const filtered = scheduled
    .filter((asm) => {
      const learner = users.find((u) => u.id === asm.learnerId);
      const matchSearch = learner
        ? learner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          learner.id.toLowerCase().includes(searchQuery.toLowerCase())
        : false;
      const matchStatus = statusFilter === "ALL" || asm.status === statusFilter;
      const matchSite = siteFilter === "ALL" || (learner && learner.siteId === siteFilter);
      const matchRole = roleFilter === "ALL" || (learner && learner.jobRoleId === roleFilter);

      return matchSearch && matchStatus && matchSite && matchRole;
    })
    .sort((a, b) => {
      let valA = "";
      let valB = "";

      if (sortKey === "learner") {
        valA = users.find((u) => u.id === a.learnerId)?.name || "";
        valB = users.find((u) => u.id === b.learnerId)?.name || "";
      } else if (sortKey === "template") {
        valA = templates.find((t) => t.id === a.templateId)?.title || "";
        valB = templates.find((t) => t.id === b.templateId)?.title || "";
      } else if (sortKey === "reviewer") {
        valA = reviewers.find((r) => r.id === a.reviewerId)?.name || "";
        valB = reviewers.find((r) => r.id === b.reviewerId)?.name || "";
      } else {
        valA = String(a[sortKey as keyof ScheduledAssessment] ?? "");
        valB = String(b[sortKey as keyof ScheduledAssessment] ?? "");
      }

      const comparison = String(valA).localeCompare(String(valB));
      return sortAsc ? comparison : -comparison;
    });

  const getStatusColor = (status: ScheduledAssessment["status"]) => {
    switch (status) {
      case "Completed":
        return "bg-color-success-bg text-color-success";
      case "Reviewing":
        return "bg-color-warning-bg text-brand-gold";
      case "In Progress":
        return "bg-color-info-bg text-brand-teal";
      case "Overdue":
        return "bg-color-danger-bg text-color-danger animate-pulse";
      default:
        return "bg-bg-subtle text-text-muted";
    }
  };

  const headers: TableHeader[] = [
    { key: "learner", label: "Learner", sortable: true },
    { key: "template", label: "Assessment Template", sortable: true },
    { key: "reviewer", label: "Assigned Reviewer", sortable: true },
    { key: "scheduledDate", label: "Scheduled Date", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Header */}
      <div className="card-hover flex flex-col gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div className="relative flex-1 w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
            <input
              type="text"
              placeholder="Search learner name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Reviewing">Reviewing</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>

            {/* Site Filter */}
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>{site.name}</option>
              ))}
            </select>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="ALL">All Job Roles</option>
              {jobRoles.map((role) => (
                <option key={role.id} value={role.id}>{role.title}</option>
              ))}
            </select>

            <button
              onClick={handleOpenSchedule}
              className="h-10 px-4 bg-brand-teal hover:bg-brand-teal/90 text-white rounded-radius-md text-xs font-bold shadow-sm transition-default flex items-center gap-1.5 ml-auto lg:ml-0"
            >
              <Plus size={14} /> Schedule New
            </button>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <AdminTable
        headers={headers}
        onSort={handleSort}
        emptyMessage="No scheduled assessments found matching criteria."
        renderRow={(asm, idx) => {
          const learner = users.find((u) => u.id === asm.learnerId);
          const template = templates.find((t) => t.id === asm.templateId);
          const reviewer = reviewers.find((r) => r.id === asm.reviewerId);
          const learnerSite = sites.find((s) => s.id === learner?.siteId)?.name || "Unknown Site";

          return (
            <tr
              key={asm.id}
              className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}
            >
              <td className="p-4">
                <div className="font-semibold text-brand-navy">{learner ? learner.name : `EMP (${asm.learnerId})`}</div>
                <div className="text-[10px] text-text-muted mt-0.5">{learnerSite}</div>
              </td>
              <td className="p-4 text-xs font-medium text-brand-navy max-w-[200px] truncate">
                {template ? template.title : `Template ID: ${asm.templateId}`}
              </td>
              <td className="p-4 text-xs text-text-secondary">
                {reviewer ? reviewer.name : <span className="italic text-text-muted">Unassigned</span>}
              </td>
              <td className="p-4 text-xs text-text-secondary font-mono">
                {asm.scheduledDate}
              </td>
              <td className="p-4">
                <span className={`inline-block px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold ${getStatusColor(asm.status)}`}>
                  {asm.status}
                </span>
              </td>
              <td className="p-4">
                <button
                  onClick={() => onOpenDetail(asm)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-bg-surface hover:bg-bg-subtle text-xs font-semibold text-brand-navy rounded-radius-md border border-color-border-default transition-default"
                >
                  <Eye size={12} />
                  <span>Review / Log</span>
                </button>
              </td>
            </tr>
          );
        }}
        data={filtered}
      />

      {/* Scheduling dialog modal */}
      {isScheduleOpen && (
        <div
          className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scheduled-assessment-title"
        >
          <div
            className="absolute inset-0 bg-brand-navy/40 backdrop-blur-[2px]"
            onClick={() => setIsScheduleOpen(false)}
            aria-hidden="true"
          />
          
          <div className="w-full max-w-md bg-bg-white rounded-radius-md border border-color-border-subtle shadow-2xl overflow-hidden relative z-10 animate-fade-in">
            {/* Header */}
            <div className="px-6 py-4 bg-bg-surface border-b border-color-border-subtle flex items-center justify-between">
              <h3 id="scheduled-assessment-title" className="font-display font-semibold text-brand-navy text-sm">
                Schedule New Assessment
              </h3>
              <button
                type="button"
                onClick={() => setIsScheduleOpen(false)}
                className="text-text-secondary hover:text-text-primary p-1 rounded-radius-full hover:bg-bg-subtle transition-default"
                aria-label="Close schedule dialog"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-2.5 bg-color-danger-bg border border-color-danger text-xs text-color-danger font-semibold rounded-radius-sm">
                  {errorMsg}
                </div>
              )}

              {/* Template Select */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Select Template *
                </label>
                <select
                  required
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                >
                  {templates.map((temp) => (
                    <option key={temp.id} value={temp.id}>
                      {temp.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Learner Select */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Select Learner *
                </label>
                <select
                  required
                  value={learnerId}
                  onChange={(e) => setLearnerId(e.target.value)}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                >
                  <option value="" disabled>Choose a learner</option>
                  {learnerUsers.map((learner) => (
                    <option key={learner.id} value={learner.id}>
                      {learner.name} ({learner.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Reviewer Select */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Assign Reviewer / Assessor
                </label>
                <select
                  value={reviewerId}
                  onChange={(e) => setReviewerId(e.target.value)}
                  className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  {reviewers.map((rev) => (
                    <option key={rev.id} value={rev.id}>
                      {rev.name} ({rev.activeAssignmentsCount} active)
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Select */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
                  Scheduled Date *
                </label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
              </div>

              {/* Action Buttons */}
              <div className="border-t border-color-border-subtle pt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="px-4 py-2 border border-color-border-default rounded-radius-md text-xs font-semibold text-text-secondary hover:bg-bg-subtle transition-default"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default"
                >
                  Create Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
