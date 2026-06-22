"use client";

import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { AssessmentTemplate, ScheduledAssessment, Reviewer } from "../../data/assessments";
import { UserRecord } from "../../data/admin";

interface AssessmentTemplatesScreenProps {
  templates: AssessmentTemplate[];
  users: UserRecord[];
  reviewers: Reviewer[];
  onScheduleAssessment: (newAsm: ScheduledAssessment) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToScheduled: () => void;
}

export default function AssessmentTemplatesScreen({
  templates,
  users,
  reviewers,
  onScheduleAssessment,
  showToast,
  onRedirectToScheduled
}: AssessmentTemplatesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [schedulingTemplate, setSchedulingTemplate] = useState<AssessmentTemplate | null>(null);

  // Form states for scheduling
  const [learnerId, setLearnerId] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const filtered = templates.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const learnerUsers = users.filter((u) => u.role === "LEARNER" && u.status !== "Deactivated");

  const handleOpenSchedule = (temp: AssessmentTemplate) => {
    setSchedulingTemplate(temp);
    setLearnerId(learnerUsers[0]?.id || "");
    setReviewerId(reviewers[0]?.id || "");
    setScheduledDate(new Date().toISOString().split("T")[0]);
    setErrorMsg("");
  };

  const handleCloseSchedule = () => {
    setSchedulingTemplate(null);
  };

  useEffect(() => {
    if (!schedulingTemplate) return;

    document.body.classList.add("overflow-hidden");
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseSchedule();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [schedulingTemplate]);

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!learnerId) {
      setErrorMsg("Please select a learner.");
      return;
    }
    if (!scheduledDate) {
      setErrorMsg("Please select a scheduled date.");
      return;
    }

    const newAsm: ScheduledAssessment = {
      id: `asm-${Date.now()}`,
      templateId: schedulingTemplate!.id,
      learnerId,
      reviewerId: reviewerId || null,
      status: "Scheduled",
      scheduledDate,
      checklistResults: {}
    };

    onScheduleAssessment(newAsm);
    showToast("success", `Successfully scheduled "${schedulingTemplate!.title}".`);
    setSchedulingTemplate(null);
    onRedirectToScheduled();
  };

  return (
    <div className="space-y-6">
      
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
          />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((temp) => (
          <div
            key={temp.id}
            className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between transition-default"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-brand-navy/10 text-brand-teal uppercase">
                  Template ID: {temp.id}
                </span>
                <span className="text-[10px] text-text-muted font-bold">
                  Pass Mark: {temp.passMark} / {temp.maxScore}
                </span>
              </div>
              <h3 className="font-display font-semibold text-base text-brand-navy mb-2">
                {temp.title}
              </h3>
              <p className="text-xs text-text-muted mb-4 leading-relaxed">
                {temp.description}
              </p>

              {/* Checklist items summary */}
              <div className="bg-bg-surface p-3.5 rounded-radius-sm border border-color-border-subtle mb-4">
                <span className="block text-[10px] font-bold text-text-secondary uppercase mb-2">
                  Key Evaluation Checklist Requirements
                </span>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  {temp.checklistItems.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-brand-teal font-bold select-none">&bull;</span>
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                  {temp.checklistItems.length > 3 && (
                    <li className="text-[10px] text-text-muted font-semibold pl-3 italic">
                      + {temp.checklistItems.length - 3} more verification steps.
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <button
              onClick={() => handleOpenSchedule(temp)}
              className="w-full py-2 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default"
            >
              Schedule Assessment Instance
            </button>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full card-hover bg-bg-white border border-color-border-subtle p-12 text-center text-text-muted rounded-radius-md shadow-sm">
            No assessment templates found matching search criteria.
          </div>
        )}
      </div>

      {/* Scheduling Modal */}
      {schedulingTemplate && (
        <div
          className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-schedule-title"
        >
          <div
            className="absolute inset-0 bg-brand-navy/40 backdrop-blur-[2px]"
            onClick={handleCloseSchedule}
            aria-hidden="true"
          />
          
          <div className="w-full max-w-md bg-bg-white rounded-radius-md border border-color-border-subtle shadow-2xl overflow-hidden relative z-10 animate-fade-in">
            {/* Header */}
            <div className="px-6 py-4 bg-bg-surface border-b border-color-border-subtle flex items-center justify-between">
              <h3 id="template-schedule-title" className="font-display font-semibold text-brand-navy text-sm">
                Schedule Assessment Setup
              </h3>
              <button
                type="button"
                onClick={handleCloseSchedule}
                className="text-text-secondary hover:text-text-primary p-1 rounded-radius-full hover:bg-bg-subtle transition-default"
                aria-label="Close schedule dialog"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              <div className="text-xs text-text-muted">
                Scheduling a new instance of <strong>{schedulingTemplate.title}</strong>.
              </div>

              {errorMsg && (
                <div className="p-2.5 bg-color-danger-bg border border-color-danger text-xs text-color-danger font-semibold rounded-radius-sm">
                  {errorMsg}
                </div>
              )}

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
                  onClick={handleCloseSchedule}
                  className="px-4 py-2 border border-color-border-default rounded-radius-md text-xs font-semibold text-text-secondary hover:bg-bg-subtle transition-default"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default"
                >
                  Schedule Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
