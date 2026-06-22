"use client";

import React, { useState } from "react";
import { ClipboardList, ShieldAlert, BookOpen, LayoutDashboard } from "lucide-react";
import { ScheduledAssessment, AssessmentTemplate, Reviewer } from "../../data/assessments";
import { UserRecord, Site, JobRole } from "../../data/admin";

import AssessmentsOverview from "./AssessmentsOverview";
import ReviewerQueueScreen from "./ReviewerQueueScreen";
import ScheduledAssessmentsScreen from "./ScheduledAssessmentsScreen";
import AssessmentTemplatesScreen from "./AssessmentTemplatesScreen";
import AssessmentDetailDrawer from "./AssessmentDetailDrawer";

interface AssessmentsRouterProps {
  scheduled: ScheduledAssessment[];
  templates: AssessmentTemplate[];
  users: UserRecord[];
  reviewers: Reviewer[];
  sites: Site[];
  jobRoles: JobRole[];
  onScheduleAssessment: (newAsm: ScheduledAssessment) => void;
  onUpdateAssessment: (updated: ScheduledAssessment) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function AssessmentsRouter({
  scheduled,
  templates,
  users,
  reviewers,
  sites,
  jobRoles,
  onScheduleAssessment,
  onUpdateAssessment,
  showToast
}: AssessmentsRouterProps) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedAsm, setSelectedAsm] = useState<ScheduledAssessment | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDetail = (asm: ScheduledAssessment) => {
    setSelectedAsm(asm);
    setIsDrawerOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDrawerOpen(false);
    setSelectedAsm(null);
  };

  const handleSaveAssessment = (updated: ScheduledAssessment) => {
    onUpdateAssessment(updated);
    showToast("success", `Assessment status updated successfully.`);
  };

  const handleUpdateReviewer = (asmId: string, reviewerId: string | null) => {
    const asm = scheduled.find((s) => s.id === asmId);
    if (asm) {
      onUpdateAssessment({
        ...asm,
        reviewerId,
        status: reviewerId && asm.status === "Scheduled" ? "In Progress" : asm.status
      });
    }
  };

  // Find template matching selected assessment
  const selectedTemplate = selectedAsm
    ? templates.find((t) => t.id === selectedAsm.templateId) || null
    : null;

  const renderActiveTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <AssessmentsOverview
            scheduled={scheduled}
            templates={templates}
            reviewers={reviewers}
            onTabChange={setActiveTab}
          />
        );
      case "queue":
        return (
          <ReviewerQueueScreen
            scheduled={scheduled}
            templates={templates}
            users={users}
            reviewers={reviewers}
            sites={sites}
            jobRoles={jobRoles}
            onOpenDetail={handleOpenDetail}
            onUpdateReviewer={handleUpdateReviewer}
            showToast={showToast}
          />
        );
      case "scheduled":
        return (
          <ScheduledAssessmentsScreen
            scheduled={scheduled}
            templates={templates}
            users={users}
            reviewers={reviewers}
            sites={sites}
            jobRoles={jobRoles}
            onOpenDetail={handleOpenDetail}
            onScheduleAssessment={onScheduleAssessment}
            showToast={showToast}
          />
        );
      case "templates":
        return (
          <AssessmentTemplatesScreen
            templates={templates}
            users={users}
            reviewers={reviewers}
            onScheduleAssessment={onScheduleAssessment}
            showToast={showToast}
            onRedirectToScheduled={() => setActiveTab("scheduled")}
          />
        );
      default:
        return null;
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "queue", label: "Reviewer Queue", icon: ShieldAlert, count: scheduled.filter((s) => s.status === "Reviewing" || s.status === "In Progress" || s.status === "Overdue").length },
    { id: "scheduled", label: "Scheduled Assessments", icon: ClipboardList },
    { id: "templates", label: "Templates Catalog", icon: BookOpen }
  ];

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl text-brand-navy leading-none">
          Assessments Control Center
        </h1>
        <p className="text-xs text-text-muted mt-1">
          Perform site evaluations, review audit logs, and record compliance ratings.
        </p>
      </div>

      {/* Tabs navigation bar */}
      <div className="card-hover flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm">
        <div className="flex flex-wrap gap-2 w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-radius-md text-xs font-semibold transition-default ${
                  isActive
                    ? "bg-brand-navy text-bg-white shadow-sm font-bold"
                    : "text-text-secondary hover:bg-bg-subtle hover:text-brand-navy"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-radius-full text-[9px] font-bold ${
                    isActive ? "bg-brand-gold text-brand-navy" : "bg-color-warning-bg text-brand-gold animate-pulse"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content pane */}
      <div className="space-y-6">
        {renderActiveTab()}
      </div>

      {/* Shared Detail Drawer */}
      <AssessmentDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDetail}
        assessment={selectedAsm}
        template={selectedTemplate}
        users={users}
        reviewers={reviewers}
        onSave={handleSaveAssessment}
      />

    </div>
  );
}
