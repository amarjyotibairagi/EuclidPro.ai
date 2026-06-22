"use client";

import React from "react";
import { ClipboardList, CheckCircle2, AlertCircle, Clock, ArrowUpRight } from "lucide-react";
import { ScheduledAssessment, AssessmentTemplate, Reviewer } from "../../data/assessments";

interface AssessmentsOverviewProps {
  scheduled: ScheduledAssessment[];
  templates: AssessmentTemplate[];
  reviewers: Reviewer[];
  onTabChange: (tab: string) => void;
}

export default function AssessmentsOverview({
  scheduled,
  templates,
  reviewers,
  onTabChange
}: AssessmentsOverviewProps) {
  
  // Calculate dynamic KPIs
  const totalCount = scheduled.length;
  const completedCount = scheduled.filter((s) => s.status === "Completed").length;
  const pendingReviewCount = scheduled.filter((s) => s.status === "Reviewing").length;
  const inProgressCount = scheduled.filter((s) => s.status === "In Progress").length;
  const overdueCount = scheduled.filter((s) => s.status === "Overdue").length;

  // Passing assessments
  const passedAssessments = scheduled.filter((s) => {
    if (s.status !== "Completed" || s.score === undefined) return false;
    const temp = templates.find((t) => t.id === s.templateId);
    return temp ? s.score >= temp.passMark : false;
  });

  const passRate = completedCount > 0 ? Math.round((passedAssessments.length / completedCount) * 100) : 100;

  // Active workload
  const totalActiveReviews = scheduled.filter((s) => s.status === "Reviewing" || s.status === "In Progress").length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner Alert */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest">
            Module Overview
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            Workforce Assessments Dashboard
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Evaluate, verify, and document operational compliance metrics and competency validations across sites and teams.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10">
          <ClipboardList className="text-brand-teal" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{totalCount}</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Total Managed Evaluates
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Scheduled */}
        <div className="card-hover bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Scheduled / Active</span>
            <Clock className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {scheduled.filter((s) => s.status === "Scheduled" || s.status === "In Progress").length}
            </div>
            <p className="text-[10px] text-text-muted">
              {inProgressCount} currently in progress
            </p>
          </div>
        </div>

        {/* Reviewing */}
        <button
          onClick={() => onTabChange("queue")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Pending Review</span>
            <ClipboardList className="text-brand-gold" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy flex items-center gap-1.5">
              {pendingReviewCount}
              <ArrowUpRight size={16} className="text-brand-gold animate-pulse" />
            </div>
            <p className="text-[10px] text-brand-teal font-semibold">
              Action required by Reviewer
            </p>
          </div>
        </button>

        {/* Completed */}
        <div className="card-hover bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Completed</span>
            <CheckCircle2 className="text-color-success" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {completedCount}
            </div>
            <p className="text-[10px] text-text-muted">
              {passRate}% average passing rate
            </p>
          </div>
        </div>

        {/* Overdue */}
        <div className="card-hover bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Overdue</span>
            <AlertCircle className="text-color-danger" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {overdueCount}
            </div>
            <p className="text-[10px] text-text-muted">
              Requires immediate action
            </p>
          </div>
        </div>

      </div>

      {/* Reviewers and Breakdown Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Workload list */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-color-border-subtle pb-3">
            <h3 className="font-display font-semibold text-sm text-brand-navy">
              Reviewer Workload & Review Queue
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-color-info-bg text-brand-navy">
              {totalActiveReviews} Active Evaluations
            </span>
          </div>

          <div className="divide-y divide-color-border-subtle">
            {reviewers.map((rev) => {
              // Calculate real-time active assignment count
              const activeCount = scheduled.filter(
                (s) => s.reviewerId === rev.id && (s.status === "Reviewing" || s.status === "In Progress")
              ).length;

              return (
                <div key={rev.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-radius-full bg-brand-navy/10 flex items-center justify-center font-bold text-brand-teal">
                      {rev.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-brand-navy">{rev.name}</div>
                      <div className="text-text-muted text-[10px]">{rev.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-text-secondary">{activeCount} assigned</span>
                    <span
                      className={`h-2.5 w-2.5 rounded-radius-full ${
                        activeCount > 2 ? "bg-brand-gold" : activeCount > 0 ? "bg-brand-teal" : "bg-bg-subtle"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md md:col-span-1 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1">
              Assessment Quick Actions
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Schedule or configure assessment workflows.
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => onTabChange("scheduled")}
              className="w-full py-2 bg-brand-teal text-white rounded-radius-md text-xs font-semibold hover:bg-brand-teal/90 transition-default shadow-sm flex items-center justify-center gap-1.5"
            >
              <ClipboardList size={14} /> Schedule Assessment
            </button>
            <button
              onClick={() => onTabChange("templates")}
              className="w-full py-2 bg-bg-surface hover:bg-bg-subtle border border-color-border-default text-text-primary rounded-radius-md text-xs font-semibold transition-default flex items-center justify-center gap-1.5"
            >
              <ClipboardList size={14} /> View Templates Catalog
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
