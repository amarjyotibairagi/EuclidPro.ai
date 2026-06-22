"use client";
import React, { useState } from "react";
import { BookOpen, Clock, CheckCircle2, Search, Play, X, ChevronLeft, ChevronRight, Award } from "lucide-react";
import { AssignedTraining } from "../../data/learner";

interface LearnerTrainingScreenProps {
  assignedTraining: AssignedTraining[];
  onUpdateTrainingProgress: (id: string, progressPercentage: number, status: AssignedTraining["status"]) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

interface Slide {
  title: string;
  content: string;
}

const mockSlides: Record<string, Slide[]> = {
  "mod-1": [
    { title: "Introduction to Safety", content: "Identify primary site hazard indicators, access routes, and emergency notification zones. Ensure appropriate protective equipment is inspected before entering any work area." },
    { title: "Standard Operations", content: "Maintain clear communication protocols with team supervisors. Log all minor incidents immediately in the central safety ledger to prevent wider operational risks." },
    { title: "Emergency Protocols", content: "In case of warning alarms, safely shut down local machinery and evacuate via designated pathways. Account for all teammates at the muster point." }
  ],
  "mod-2": [
    { title: "Equipment Operations Check", content: "Perform pre-start inspections on all high-impact tools. Validate certification logs and maintenance histories before operating heavy equipment." },
    { title: "Site Controls & Boundaries", content: "Establish safety barriers around active work zones. Confirm work permits are active and authorized by the primary site safety manager." },
    { title: "Compliance Checklists", content: "Go through the step-by-step checklist for safe operations, ensuring full compliance with regulatory standards." }
  ],
  "mod-3": [
    { title: "Regulatory Compliance Basics", content: "Understand your industry's compliance standards, audit cadences, and legal mandates. Familiarize yourself with the tenant policies." },
    { title: "Audit Preparedness", content: "How to maintain documentation and compliance histories. Learn the process of access reviews and team credential audits." },
    { title: "Core Accountability Standards", content: "Promote a safety-first and compliance-oriented culture. Review team-level and site-level accountability metrics." }
  ]
};

export default function LearnerTrainingScreen({
  assignedTraining,
  onUpdateTrainingProgress,
  showToast
}: LearnerTrainingScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | "Not Started" | "In Progress" | "Completed">("All");
  
  // Player State
  const [activePlayerModule, setActivePlayerModule] = useState<AssignedTraining | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const handleStartModule = (module: AssignedTraining) => {
    setActivePlayerModule(module);
    setCurrentSlideIndex(0);
    if (module.status === "Not Started") {
      onUpdateTrainingProgress(module.id, 10, "In Progress");
    }
  };

  const handleNextSlide = () => {
    if (!activePlayerModule) return;
    const slides = mockSlides[activePlayerModule.moduleId] || [];
    if (currentSlideIndex < slides.length - 1) {
      const nextIndex = currentSlideIndex + 1;
      setCurrentSlideIndex(nextIndex);
      // Update intermediate progress
      const progressPercent = Math.round(((nextIndex + 1) / (slides.length + 1)) * 100);
      onUpdateTrainingProgress(activePlayerModule.id, Math.max(activePlayerModule.progressPercentage, progressPercent), "In Progress");
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleCompleteModule = () => {
    if (!activePlayerModule) return;
    onUpdateTrainingProgress(activePlayerModule.id, 100, "Completed");
    showToast("success", `Completed module: ${activePlayerModule.moduleTitle}`);
    setActivePlayerModule(null);
  };

  const filteredTraining = assignedTraining.filter((item) => {
    const matchesSearch = item.moduleTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "All" || item.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Bar */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search training modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {(["All", "Not Started", "In Progress", "Completed"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-radius-md text-xs font-semibold transition-default ${
                activeFilter === filter
                  ? "bg-brand-navy text-bg-white shadow-sm font-bold"
                  : "text-text-secondary hover:bg-bg-subtle hover:text-brand-navy border border-color-border-subtle"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Training Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTraining.map((item) => {
          const statusColors = {
            "Completed": "bg-color-success-bg text-color-success border-color-success/15",
            "In Progress": "bg-color-warning-bg text-brand-gold border-brand-gold/15",
            "Not Started": "bg-bg-subtle text-text-muted border-color-border-default"
          };

          return (
            <div
              key={item.id}
              className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between min-h-60 transition-default"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold border ${statusColors[item.status]}`}>
                    {item.status}
                  </span>
                  <BookOpen size={16} className="text-brand-teal" />
                </div>
                
                <div>
                  <h3 className="font-display font-semibold text-sm text-brand-navy mb-1 leading-snug">
                    {item.moduleTitle}
                  </h3>
                  <span className="text-[10px] text-text-muted font-semibold block">
                    ID: {item.moduleId}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-text-muted font-bold">
                    <span>Progress</span>
                    <span>{item.progressPercentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-bg-subtle rounded-radius-full overflow-hidden">
                    <div
                      style={{ width: `${item.progressPercentage}%` }}
                      className="h-full bg-brand-teal transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-color-border-subtle flex items-center justify-between">
                <div className="flex items-center gap-1 text-[10px] text-text-muted">
                  <Clock size={12} />
                  <span>Due: {item.dueDate}</span>
                </div>

                <button
                  onClick={() => handleStartModule(item)}
                  className={`px-3 py-1.5 rounded-radius-md text-xs font-bold transition-default flex items-center gap-1 shadow-sm ${
                    item.status === "Completed"
                      ? "bg-bg-surface hover:bg-bg-subtle text-brand-teal border border-color-border-subtle"
                      : "bg-brand-gold text-brand-navy hover:shadow-gold-glow"
                  }`}
                >
                  {item.status === "Completed" ? (
                    <>
                      <CheckCircle2 size={12} />
                      <span>Review</span>
                    </>
                  ) : (
                    <>
                      <Play size={12} fill="currentColor" />
                      <span>{item.status === "In Progress" ? "Resume" : "Start"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {filteredTraining.length === 0 && (
          <div className="col-span-full bg-bg-white border border-color-border-subtle p-8 rounded-radius-md text-center text-sm text-text-muted">
            No training modules match your filters.
          </div>
        )}
      </div>

      {/* Simulator Player Drawer / Overlay */}
      {activePlayerModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/40 backdrop-blur-sm p-4">
          <div className="bg-bg-white w-full max-w-2xl rounded-radius-lg border border-color-border-default shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="bg-brand-navy p-4 flex items-center justify-between text-bg-white">
              <div className="space-y-0.5">
                <span className="text-[10px] text-brand-glow font-bold uppercase tracking-wider">
                  Interactive Training Simulator
                </span>
                <h3 className="font-display font-semibold text-sm">
                  {activePlayerModule.moduleTitle}
                </h3>
              </div>
              <button
                onClick={() => setActivePlayerModule(null)}
                className="p-1 rounded-radius-md hover:bg-white/10 text-bg-white/80 hover:text-bg-white transition-default"
              >
                <X size={18} />
              </button>
            </div>

            {/* Slide Viewer */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-bg-base">
              
              {/* Progress Indicator */}
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span className="font-semibold">
                  Slide {currentSlideIndex + 1} of {(mockSlides[activePlayerModule.moduleId] || []).length}
                </span>
                <span className="font-mono font-bold">
                  {Math.round(((currentSlideIndex + 1) / ((mockSlides[activePlayerModule.moduleId] || []).length)) * 100)}% Slide Completion
                </span>
              </div>
              
              {/* Slide Content Panel */}
              <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-sm space-y-4 min-h-48 flex flex-col justify-center">
                <h4 className="font-display font-semibold text-base text-brand-navy border-b border-color-border-subtle pb-2">
                  {(mockSlides[activePlayerModule.moduleId] || [])[currentSlideIndex]?.title || "Slide Title"}
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {(mockSlides[activePlayerModule.moduleId] || [])[currentSlideIndex]?.content || "Slide Content Loading..."}
                </p>
              </div>

            </div>

            {/* Controls Footer */}
            <div className="bg-bg-surface border-t border-color-border-default p-4 flex items-center justify-between">
              <button
                onClick={handlePrevSlide}
                disabled={currentSlideIndex === 0}
                className="px-3.5 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default text-text-secondary hover:bg-bg-white disabled:opacity-50 disabled:hover:bg-transparent transition-default flex items-center gap-1"
              >
                <ChevronLeft size={14} />
                <span>Back</span>
              </button>

              {currentSlideIndex < (mockSlides[activePlayerModule.moduleId] || []).length - 1 ? (
                <button
                  onClick={handleNextSlide}
                  className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-teal text-bg-white shadow-sm hover:opacity-90 transition-default flex items-center gap-1 font-bold"
                >
                  <span>Next Slide</span>
                  <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  onClick={handleCompleteModule}
                  className="px-3.5 py-2 text-xs font-bold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default flex items-center gap-1.5"
                >
                  <Award size={14} />
                  <span>Complete Training</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
