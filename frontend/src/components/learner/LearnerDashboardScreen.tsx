"use client";
import React from "react";
import { Award, BookOpen, Clock, AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import { AssignedTraining } from "../../data/learner";
import { IssuedCertificate } from "../../data/certificates";
import { ScheduledAssessment, initialAssessmentTemplates } from "../../data/assessments";

interface LearnerDashboardScreenProps {
  learnerName: string;
  learnerId: string;
  assignedTraining: AssignedTraining[];
  issuedCertificates: IssuedCertificate[];
  scheduledAssessments: ScheduledAssessment[];
  onStartTraining: (id: string) => void;
  onRedirectToTab: (tab: string) => void;
}

export default function LearnerDashboardScreen({
  learnerName,
  learnerId,
  assignedTraining,
  issuedCertificates,
  scheduledAssessments,
  onStartTraining,
  onRedirectToTab
}: LearnerDashboardScreenProps) {
  
  // Calculate stats
  const totalTraining = assignedTraining.length;
  const completedTraining = assignedTraining.filter((t) => t.status === "Completed").length;
  const inProgressTraining = assignedTraining.filter((t) => t.status === "In Progress").length;

  const learnerCertificates = issuedCertificates.filter((c) => c.learnerId === learnerId);
  const activeCerts = learnerCertificates.filter((c) => c.status === "Active" || c.status === "Expiring").length;
  const totalCerts = learnerCertificates.length;
  const complianceRate = totalCerts > 0 ? Math.round((activeCerts / totalCerts) * 100) : 0;

  // Filter assessments relevant to this learner
  const pendingAssessments = scheduledAssessments.filter(
    (a) =>
      a.learnerId === learnerId &&
      (a.status === "Scheduled" || a.status === "In Progress" || a.status === "Overdue")
  );

  return (
    <div className="space-y-6">
      
      {/* Welcome Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl" />
        <div className="space-y-2 relative z-10">
          <span className="text-xs font-semibold text-brand-teal uppercase tracking-widest block">
            Welcome Back
          </span>
          <h2 className="font-display font-bold text-xl text-brand-navy">
            {learnerName}
          </h2>
          <p className="text-sm text-text-muted max-w-xl">
            Monitor compliance targets, resume pending training modules, and track scheduled assessor practical checks.
          </p>
        </div>

        {/* Overall Compliance */}
        <div className="flex items-center gap-3 bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle w-full md:w-auto relative z-10 shrink-0">
          <ShieldCheck className="text-brand-teal" size={32} />
          <div>
            <div className="text-lg font-display font-bold text-brand-navy">{complianceRate}%</div>
            <div className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
              Compliance Target
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Completed Training */}
        <button
          onClick={() => onRedirectToTab("training")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Completed modules</span>
            <BookOpen className="text-brand-teal" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {completedTraining} / {totalTraining}
            </div>
            <p className="text-[10px] text-text-muted">
              View training catalog
            </p>
          </div>
        </button>

        {/* Pending Tasks */}
        <button
          onClick={() => onRedirectToTab("training")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">In Progress</span>
            <Clock className="text-brand-gold animate-pulse" size={20} style={{ animationDuration: "3s" }} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {inProgressTraining}
            </div>
            <p className="text-[10px] text-text-muted">
              Resume active training
            </p>
          </div>
        </button>

        {/* Active Certificates */}
        <button
          onClick={() => onRedirectToTab("certificates")}
          className="card-hover text-left bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32 w-full transition-default"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-text-secondary uppercase">Credentials</span>
            <Award className="text-brand-gold" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {activeCerts}
            </div>
            <p className="text-[10px] text-text-muted">
              View issued certificates
            </p>
          </div>
        </button>

        {/* Upcoming checks */}
        <div className="bg-bg-white p-5 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary uppercase">Scheduled Checks</span>
            <AlertTriangle className="text-brand-navy" size={20} />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-brand-navy">
              {pendingAssessments.length}
            </div>
            <p className="text-[10px] text-text-muted">
              Practical assessor slots
            </p>
          </div>
        </div>

      </div>

      {/* Main Content split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active training list */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md lg:col-span-2 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Active Training Modules
          </h3>

          <div className="divide-y divide-color-border-subtle space-y-4">
            {assignedTraining.filter((t) => t.status !== "Completed").map((item, idx) => (
              <div key={item.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 ${idx === 0 ? "pt-0 border-t-0" : ""}`}>
                <div className="space-y-1 pr-4">
                  <span className="font-semibold text-brand-navy text-xs md:text-sm block">
                    {item.moduleTitle}
                  </span>
                  <span className="text-[10px] text-text-muted block">
                    Target due: {item.dueDate}
                  </span>
                  
                  {/* Progress Bar */}
                  <div className="flex items-center gap-2 mt-2 w-48">
                    <div className="w-full h-1.5 bg-bg-subtle rounded-radius-full overflow-hidden">
                      <div
                        style={{ width: `${item.progressPercentage}%` }}
                        className="h-full bg-brand-teal transition-all"
                      />
                    </div>
                    <span className="text-[9px] font-mono text-text-muted font-bold">
                      {item.progressPercentage}%
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onStartTraining(item.id)}
                  className="px-3.5 py-1.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center gap-1 self-start sm:self-center"
                >
                  <span>Resume</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            ))}
            {assignedTraining.filter((t) => t.status !== "Completed").length === 0 && (
              <div className="text-center py-6 text-xs text-text-muted">
                All training modules have been completed!
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Assessments card */}
        <div className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md lg:col-span-1 space-y-4">
          <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
            Assessor Evaluations
          </h3>

          <div className="space-y-4">
            {pendingAssessments.map((asm) => {
              const template = initialAssessmentTemplates.find((t) => t.id === asm.templateId);
              const title = template ? template.title : "Practical Evaluation";
              return (
                <div key={asm.id} className="p-3 border border-color-border-subtle rounded-radius-md bg-bg-surface space-y-1.5 text-xs">
                  <span className="font-bold text-brand-navy block text-breakable">
                    {title}
                  </span>
                  <div className="text-[10px] text-text-muted space-y-0.5">
                    <div>Status: <strong className="text-brand-navy">{asm.status}</strong></div>
                    <div>Scheduled: <strong className="text-brand-navy">{asm.scheduledDate}</strong></div>
                  </div>
                </div>
              );
            })}
            {pendingAssessments.length === 0 && (
              <div className="text-center py-6 text-xs text-text-muted">
                No evaluations scheduled.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
