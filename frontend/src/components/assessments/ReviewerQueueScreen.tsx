"use client";

import React from "react";
import { UserCheck, Clock, ArrowRight, ShieldAlert } from "lucide-react";
import { ScheduledAssessment, AssessmentTemplate, Reviewer } from "../../data/assessments";
import { UserRecord, Site, JobRole } from "../../data/admin";

interface ReviewerQueueScreenProps {
  scheduled: ScheduledAssessment[];
  templates: AssessmentTemplate[];
  users: UserRecord[];
  reviewers: Reviewer[];
  sites: Site[];
  jobRoles: JobRole[];
  onOpenDetail: (asm: ScheduledAssessment) => void;
  onUpdateReviewer: (asmId: string, reviewerId: string | null) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ReviewerQueueScreen({
  scheduled,
  templates,
  users,
  reviewers,
  sites,
  jobRoles,
  onOpenDetail,
  onUpdateReviewer,
  showToast
}: ReviewerQueueScreenProps) {
  
  // Filter only Reviewing or In Progress statuses
  const queue = scheduled.filter((s) => s.status === "Reviewing" || s.status === "In Progress" || s.status === "Overdue");

  const handleReviewerChange = (asmId: string, revId: string) => {
    onUpdateReviewer(asmId, revId || null);
    showToast("success", `Assigned reviewer updated.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Overview stats bar */}
      <div className="bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-text-primary">
          <ShieldAlert className="text-brand-gold" size={16} />
          <span>
            <strong>Attention Required:</strong> {queue.length} assessments require evidence audits and score logging.
          </span>
        </div>
        <span className="font-semibold text-text-muted">
          Current Date: 2026-06-06
        </span>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {queue.map((asm) => {
          const learner = users.find((u) => u.id === asm.learnerId);
          const template = templates.find((t) => t.id === asm.templateId);
          const learnerSite = sites.find((s) => s.id === learner?.siteId)?.name || "Unknown Site";
          const learnerRole = jobRoles.find((r) => r.id === learner?.jobRoleId)?.title || "Learner";

          const totalChecklist = template?.checklistItems.length || 0;
          const checkedCount = Object.values(asm.checklistResults).filter(Boolean).length;

          return (
            <div
              key={asm.id}
              className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between transition-default relative overflow-hidden"
            >
              {/* Overdue highlight indicator */}
              {asm.status === "Overdue" && (
                <div className="absolute top-0 inset-x-0 h-1 bg-color-danger" />
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    asm.status === "Overdue"
                      ? "bg-color-danger-bg text-color-danger"
                      : asm.status === "Reviewing"
                      ? "bg-color-warning-bg text-brand-gold"
                      : "bg-color-info-bg text-brand-teal"
                  }`}>
                    {asm.status}
                  </span>
                  <span className="text-[10px] text-text-muted font-mono flex items-center gap-1">
                    <Clock size={10} /> {asm.scheduledDate}
                  </span>
                </div>

                <div className="mb-3">
                  <h4 className="font-semibold text-brand-navy text-sm leading-snug">
                    {template?.title}
                  </h4>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {template?.description}
                  </p>
                </div>

                {/* Learner Info Card */}
                <div className="bg-bg-surface p-3 rounded-radius-sm border border-color-border-subtle mb-4 space-y-1">
                  <div className="text-xs font-bold text-brand-navy">
                    {learner?.name}
                  </div>
                  <div className="text-[10px] text-text-muted">
                    {learnerRole} &bull; {learnerSite}
                  </div>
                  
                  {/* Progress bar */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-[9px] text-text-secondary font-semibold mb-1">
                      <span>Checklist items ticked</span>
                      <span>{checkedCount} / {totalChecklist}</span>
                    </div>
                    <div className="w-full h-1.5 bg-bg-subtle rounded-radius-full overflow-hidden">
                      <div
                        style={{ width: `${totalChecklist ? (checkedCount / totalChecklist) * 100 : 0}%` }}
                        className="h-full bg-brand-teal transition-all duration-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-color-border-subtle">
                {/* Quick Reviewer Assign */}
                <div>
                  <label className="block text-[10px] font-bold text-text-primary mb-1 uppercase">
                    Assign Reviewer
                  </label>
                  <select
                    value={asm.reviewerId || ""}
                    onChange={(e) => handleReviewerChange(asm.id, e.target.value)}
                    className="w-full h-8 px-2 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-teal cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {reviewers.map((rev) => (
                      <option key={rev.id} value={rev.id}>
                        {rev.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => onOpenDetail(asm)}
                  className="w-full py-2 bg-brand-gold hover:shadow-gold-glow text-brand-navy rounded-radius-md text-xs font-bold transition-default flex items-center justify-center gap-1.5"
                >
                  <UserCheck size={14} /> Open Verification Panel <ArrowRight size={12} />
                </button>
              </div>
            </div>
          );
        })}

        {queue.length === 0 && (
          <div className="col-span-full card-hover bg-bg-white border border-color-border-subtle p-12 text-center text-text-muted rounded-radius-md shadow-sm">
            All reviews completed! The queue is empty.
          </div>
        )}
      </div>

    </div>
  );
}
