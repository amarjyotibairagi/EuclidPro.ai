"use client";

import React, { useState } from "react";
import { Calendar, User } from "lucide-react";
import { ScheduledAssessment, AssessmentTemplate, Reviewer } from "../../data/assessments";
import { UserRecord } from "../../data/admin";
import AdminDrawer from "../admin/AdminDrawer";

interface AssessmentDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: ScheduledAssessment | null;
  template: AssessmentTemplate | null;
  users: UserRecord[];
  reviewers: Reviewer[];
  onSave: (updated: ScheduledAssessment) => void;
}

export default function AssessmentDetailDrawer({
  isOpen,
  onClose,
  assessment,
  template,
  users,
  reviewers,
  onSave
}: AssessmentDetailDrawerProps) {
  const [reviewerId, setReviewerId] = useState<string>("");
  const [status, setStatus] = useState<ScheduledAssessment["status"]>("Scheduled");
  const [score, setScore] = useState<string>("");
  const [comments, setComments] = useState<string>("");
  const [checklistResults, setChecklistResults] = useState<Record<string, boolean>>({});
  const [evidenceUrl, setEvidenceUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Sync local draft state when a different assessment is selected.
  const [prevAsmId, setPrevAsmId] = useState("");
  if (assessment && assessment.id !== prevAsmId) {
    setReviewerId(assessment.reviewerId || "");
    setStatus(assessment.status);
    setScore(assessment.score !== undefined ? String(assessment.score) : "");
    setComments(assessment.comments || "");
    setChecklistResults(assessment.checklistResults || {});
    setEvidenceUrl(assessment.evidenceUrl || "");
    setErrorMsg("");
    setPrevAsmId(assessment.id);
  }

  if (!assessment || !template) return null;

  const learner = users.find((u) => u.id === assessment.learnerId);
  const learnerName = learner ? learner.name : `Learner (${assessment.learnerId})`;

  const handleChecklistToggle = (idx: number) => {
    setChecklistResults((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    const numScore = score !== "" ? Number(score) : undefined;
    if (numScore !== undefined) {
      if (isNaN(numScore) || numScore < 0 || numScore > template.maxScore) {
        setErrorMsg(`Score must be a number between 0 and ${template.maxScore}.`);
        return;
      }
    }

    if (status === "Completed" && numScore === undefined) {
      setErrorMsg("A completion score is required to mark this assessment as Completed.");
      return;
    }

    // Automatically check checklist items if marking complete
    const updatedChecklist = { ...checklistResults };
    if (status === "Completed") {
      template.checklistItems.forEach((_, idx) => {
        if (updatedChecklist[idx] === undefined) {
          updatedChecklist[idx] = true;
        }
      });
    }

    const updatedAssessment: ScheduledAssessment = {
      ...assessment,
      reviewerId: reviewerId || null,
      status,
      score: numScore,
      comments: comments || undefined,
      checklistResults: updatedChecklist,
      evidenceUrl: evidenceUrl || undefined,
      completedDate: status === "Completed" ? new Date().toISOString().split("T")[0] : assessment.completedDate
    };

    onSave(updatedAssessment);
    onClose();
  };

  const handleMarkComplete = () => {
    // Convenience helper to set completed fields immediately
    setStatus("Completed");
    if (score === "") {
      setScore(String(template.passMark));
    }
    // Auto-check all items
    const allChecked: Record<string, boolean> = {};
    template.checklistItems.forEach((_, idx) => {
      allChecked[idx] = true;
    });
    setChecklistResults(allChecked);
    if (!evidenceUrl) {
      setEvidenceUrl("compliance_audit_log_verified.pdf");
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Assessment Details">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Info Header Card */}
        <div className="bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle space-y-3">
          <div>
            <span className="text-[10px] font-bold text-brand-teal uppercase tracking-widest">
              Template
            </span>
            <h3 className="font-display font-semibold text-sm text-brand-navy">
              {template.title}
            </h3>
            <p className="text-xs text-text-muted mt-1">
              {template.description}
            </p>
          </div>
          
          <div className="border-t border-color-border-subtle pt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <User size={14} className="text-brand-teal" />
              <span>
                <strong>Learner:</strong> {learnerName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Calendar size={14} className="text-brand-teal" />
              <span>
                <strong>Scheduled:</strong> {assessment.scheduledDate}
              </span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="p-3 bg-color-danger-bg border border-color-danger text-xs text-color-danger font-semibold rounded-radius-sm">
            {errorMsg}
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-4">
          
          {/* Reviewer Assignment */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Assigned Reviewer / Assessor
            </label>
            <select
              value={reviewerId}
              onChange={(e) => {
                setReviewerId(e.target.value);
                if (status === "Scheduled" && e.target.value) {
                  setStatus("In Progress");
                }
              }}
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

          {/* Status Select */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Assessment Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ScheduledAssessment["status"])}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Reviewing">Reviewing</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          {/* Score Input */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
                Evaluation Score
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="e.g. 85"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  min="0"
                  max={template.maxScore}
                  className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                  / {template.maxScore}
                </span>
              </div>
            </div>
            <div className="flex flex-col justify-end">
              <span className="text-[10px] text-text-muted leading-tight">
                <strong>Min Pass Mark:</strong> {template.passMark}
              </span>
              <span className="text-[10px] text-text-muted leading-tight mt-1">
                Score determines target competency compliance rules.
              </span>
            </div>
          </div>

          {/* Evidence Attachment */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Evidence Audit Document (Simulated)
            </label>
            <select
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="">No document attached</option>
              <option value="safety_walkthrough_checklist.pdf">safety_walkthrough_checklist.pdf</option>
              <option value="regulatory_acknowledgement_signed.pdf">regulatory_acknowledgement_signed.pdf</option>
              <option value="equipment_diagnostics_audit.pdf">equipment_diagnostics_audit.pdf</option>
              <option value="site_operations_verification.pdf">site_operations_verification.pdf</option>
            </select>
          </div>

          {/* Checklist Verification */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-text-primary uppercase tracking-wide">
              Practical Checklist Requirements
            </label>
            <div className="border border-color-border-subtle rounded-radius-md divide-y divide-color-border-subtle bg-bg-surface overflow-hidden">
              {template.checklistItems.map((item, idx) => {
                const isChecked = !!checklistResults[idx];
                return (
                  <label
                    key={idx}
                    className="flex items-start gap-3 p-3 text-xs text-text-primary cursor-pointer hover:bg-bg-subtle transition-default"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleChecklistToggle(idx)}
                      className="mt-0.5 h-4 w-4 rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
                    />
                    <span className="leading-normal">{item}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Reviewer Comments */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Reviewer Comments & Feedback
            </label>
            <textarea
              rows={3}
              placeholder="Provide constructive assessment comments..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal placeholder:text-text-muted resize-none"
            />
          </div>

        </div>

        {/* Buttons Panel */}
        <div className="border-t border-color-border-subtle pt-4 flex flex-col gap-2">
          {status !== "Completed" && (
            <button
              type="button"
              onClick={handleMarkComplete}
              className="w-full py-2.5 bg-brand-teal hover:bg-brand-teal/90 text-white rounded-radius-md text-sm font-bold shadow-sm transition-default"
            >
              Simulate Fully Auto-Complete & Pass
            </button>
          )}
          <div className="flex items-center justify-end gap-2">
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
              Save Changes
            </button>
          </div>
        </div>

      </form>
    </AdminDrawer>
  );
}
