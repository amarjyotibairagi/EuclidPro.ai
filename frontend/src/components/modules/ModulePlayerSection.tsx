"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Award,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { TrainingModule } from "../../data/modules";
import { AssignedTraining } from "../../data/learner";

interface ModulePlayerSectionProps {
  modules: TrainingModule[];
  assignedTraining: AssignedTraining[];
  onUpdateTrainingProgress: (
    id: string,
    progressPercentage: number,
    status: AssignedTraining["status"]
  ) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  isTrainee: boolean;
}

export default function ModulePlayerSection({
  modules,
  assignedTraining,
  onUpdateTrainingProgress,
  showToast,
  isTrainee
}: ModulePlayerSectionProps) {
  // Player state
  const [activeAssignedId, setActiveAssignedId] = useState<string | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  
  // Slide & Quiz state inside player
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [isAssessmentMode, setIsAssessmentMode] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [userScore, setUserScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // Micro-interaction states inside player slides
  const [slideInteractions, setSlideInteractions] = useState<Record<string, boolean>>({});

  // Resolve module content
  const activeModule = modules.find((m) => m.id === activeModuleId) || null;

  const handleStartAssigned = (item: AssignedTraining) => {
    // Locate corresponding training module
    const targetModule = modules.find((m) => m.id === item.moduleId || m.title === item.moduleTitle);
    if (!targetModule) {
      showToast("error", `Could not find source content for: ${item.moduleTitle}. Contact support.`);
      return;
    }

    setActiveAssignedId(item.id);
    setActiveModuleId(targetModule.id);
    setCurrentSlideIdx(0);
    setCurrentQuestionIdx(0);
    setIsAssessmentMode(false);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setUserScore(0);
    setShowResult(false);
    setSlideInteractions({});

    if (item.status === "Not Started") {
      onUpdateTrainingProgress(item.id, 10, "In Progress");
    }
  };

  const handleStartPreview = (moduleId: string) => {
    setActiveAssignedId(null);
    setActiveModuleId(moduleId);
    setCurrentSlideIdx(0);
    setCurrentQuestionIdx(0);
    setIsAssessmentMode(false);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setUserScore(0);
    setShowResult(false);
    setSlideInteractions({});
    showToast("info", "Starting interactive preview mode.");
  };

  const handleNextSlide = () => {
    if (!activeModule) return;
    
    // Check slide micro-interaction requirement (e.g. click to check site map or accept rules)
    const currentSlide = activeModule.slides[currentSlideIdx];
    const interactionKey = `${activeModule.id}-${currentSlideIdx}`;
    if (currentSlide.templateId === "warning_caution" && !slideInteractions[interactionKey]) {
      showToast("warning", "Please click the caution verification button before moving to the next slide.");
      return;
    }

    if (currentSlideIdx < activeModule.slides.length - 1) {
      const nextIdx = currentSlideIdx + 1;
      setCurrentSlideIdx(nextIdx);
      
      // Update progress in-realtime for assigned course
      if (activeAssignedId) {
        const totalSteps = activeModule.slides.length + 1;
        const percent = Math.round(((nextIdx + 1) / totalSteps) * 100);
        onUpdateTrainingProgress(activeAssignedId, percent, "In Progress");
      }
    } else {
      setIsAssessmentMode(true);
      showToast("success", "Course slides complete. Assessment mode unlocked.");
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIdx > 0) {
      setCurrentSlideIdx(currentSlideIdx - 1);
    }
  };

  const handleSubmitAnswer = () => {
    if (!activeModule || !selectedOption) return;

    const currentQuestion = activeModule.questions[currentQuestionIdx];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    if (isCorrect) {
      setUserScore((prev) => prev + 10);
      showToast("success", "Correct answer!");
    } else {
      showToast("error", "Incorrect answer.");
    }
    setIsAnswerSubmitted(true);
  };

  const handleNextQuestion = () => {
    if (!activeModule) return;

    setSelectedOption(null);
    setIsAnswerSubmitted(false);

    if (currentQuestionIdx < activeModule.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setShowResult(true);
      
      // Compute final result
      const finalScore = userScore + (selectedOption === activeModule.questions[currentQuestionIdx].correctAnswer ? 10 : 0);
      const passed = finalScore >= activeModule.passMarks;

      if (activeAssignedId) {
        if (passed) {
          onUpdateTrainingProgress(activeAssignedId, 100, "Completed");
        } else {
          onUpdateTrainingProgress(activeAssignedId, 90, "In Progress");
        }
      }
    }
  };

  const handleReset = () => {
    setCurrentSlideIdx(0);
    setCurrentQuestionIdx(0);
    setIsAssessmentMode(false);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setUserScore(0);
    setShowResult(false);
    setSlideInteractions({});
    showToast("info", "Resetting slide training deck.");
  };

  const handleClosePlayer = () => {
    setActiveModuleId(null);
    setActiveAssignedId(null);
  };

  // Render variables
  const totalQuestions = activeModule?.questions.length || 0;
  const maxScore = totalQuestions * 10;
  const isPassed = userScore >= (activeModule?.passMarks || 10);
  const currentSlide = activeModule?.slides[currentSlideIdx] || null;
  const currentQuestion = activeModule?.questions[currentQuestionIdx] || null;
  const currentInteractionKey = `${activeModuleId}-${currentSlideIdx}`;

  return (
    <div className="space-y-6">
      {/* 1. TRAINEE LANDING VIEW */}
      {!activeModuleId && (
        <div className="space-y-6">
          <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-base text-brand-navy">
                {isTrainee ? "My Assigned Courses" : "Course Catalog"}
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                {isTrainee
                  ? "Select an assigned course below to start or resume your learning path."
                  : "Preview interactive learner players for any active course."}
              </p>
            </div>

            {/* Admin preview picker */}
            {!isTrainee && modules.length > 0 && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-semibold text-brand-navy whitespace-nowrap">Quick Preview:</span>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) handleStartPreview(e.target.value);
                  }}
                  className="h-9 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy cursor-pointer w-full sm:w-56"
                >
                  <option value="">-- Choose Course --</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.status})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Assigned training grid */}
          {assignedTraining.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assignedTraining.map((item) => {
                const statusColors = {
                  Completed: "bg-color-success-bg text-color-success border-color-success/15",
                  "In Progress": "bg-color-warning-bg text-brand-gold border-brand-gold/15",
                  "Not Started": "bg-bg-subtle text-text-muted border-color-border-default"
                };

                return (
                  <div
                    key={item.id}
                    className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between min-h-[220px] transition-default"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold border ${
                            statusColors[item.status] || statusColors["Not Started"]
                          }`}
                        >
                          {item.status}
                        </span>
                        <BookOpen size={16} className="text-brand-teal" />
                      </div>

                      <div>
                        <h3 className="font-display font-semibold text-sm text-brand-navy mb-1 leading-snug">
                          {item.moduleTitle}
                        </h3>
                        <span className="text-[10px] text-text-muted font-semibold block">
                          Course Reference: {item.moduleId}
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
                            className="h-full bg-brand-teal transition-all duration-300"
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
                        onClick={() => handleStartAssigned(item)}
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
            </div>
          ) : (
            <div className="bg-bg-white border border-color-border-subtle p-8 rounded-radius-md text-center max-w-lg mx-auto space-y-3">
              <AlertCircle className="mx-auto text-text-muted" size={40} />
              <h3 className="font-display font-semibold text-base text-brand-navy">No Assigned Training</h3>
              <p className="text-xs text-text-muted">
                There are no training courses assigned to your account profile at this time.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. DYNAMIC INTERACTIVE PLAYER DRAWER */}
      {activeModuleId && activeModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/45 backdrop-blur-md p-4">
          <div className="bg-bg-white w-full max-w-3xl rounded-radius-lg border border-color-border-default shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Player Header */}
            <div className="bg-brand-navy p-4 flex items-center justify-between text-bg-white shrink-0">
              <div className="space-y-0.5">
                <span className="text-[10px] text-brand-gold font-bold uppercase tracking-wider flex items-center gap-1">
                  <BookOpen size={10} />
                  Course Delivery System
                </span>
                <h3 className="font-display font-bold text-sm tracking-tight">
                  {activeModule.title}
                </h3>
              </div>
              <button
                onClick={handleClosePlayer}
                className="p-1 rounded hover:bg-white/10 text-bg-white/80 hover:text-bg-white transition-default"
                title="Close Training Player"
              >
                <X size={18} />
              </button>
            </div>

            {/* Player Body Area */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-bg-base">
              
              {/* Hierarchy indicator bar */}
              <div className="flex items-center justify-between text-xs text-text-muted border-b border-color-border-subtle pb-3 shrink-0">
                <div className="flex items-center gap-1.5 font-medium">
                  <span>Course</span>
                  <ChevronRight size={10} />
                  <span className="text-brand-navy font-bold">{activeModule.title}</span>
                  <ChevronRight size={10} />
                  <span>
                    {!isAssessmentMode
                      ? `Slide ${currentSlideIdx + 1} of ${activeModule.slides.length}`
                      : `Assessment Q${currentQuestionIdx + 1} of ${totalQuestions}`}
                  </span>
                </div>
                <span className="font-mono font-bold text-brand-navy">
                  {!isAssessmentMode
                    ? `${Math.round(((currentSlideIdx + 1) / (activeModule.slides.length + 1)) * 100)}% Slide progress`
                    : `${Math.round(((currentQuestionIdx + 1) / totalQuestions) * 100)}% Quiz progress`}
                </span>
              </div>

              {/* SLIDES MODE PANEL */}
              {!isAssessmentMode && !showResult && currentSlide && (
                <div className="space-y-5">
                  <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md min-h-[260px] flex flex-col justify-between">
                    <div>
                      <h4 className="font-display font-bold text-base text-brand-navy border-b border-color-border-subtle pb-2 mb-3">
                        {currentSlide.title}
                      </h4>

                      {/* Display media preview if embedded */}
                      {currentSlide.mediaType !== "none" && (
                        <div className="w-full h-32 bg-bg-subtle border border-color-border-default rounded flex items-center justify-center text-text-muted text-[10px] font-bold mb-4 font-mono">
                          [ {currentSlide.mediaType.toUpperCase()} MEDIA ASSET: {currentSlide.mediaUrl || "Default Placeholder"} ]
                        </div>
                      )}

                      <p className="text-xs text-text-secondary leading-relaxed font-sans">
                        {currentSlide.body}
                      </p>
                    </div>

                    {/* Interactive Component placeholder */}
                    {currentSlide.templateId === "warning_caution" && (
                      <div className="mt-4 p-3 bg-color-warning-bg/40 border border-brand-gold/15 rounded-radius-sm space-y-2">
                        <div className="flex items-start gap-2 text-xs">
                          <AlertCircle size={15} className="text-brand-gold shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-brand-navy">Simulation Interactive Checkpoint</p>
                            <p className="text-[10px] text-text-muted">
                              Please verify that you have understood the warnings and caution protocols before moving forward.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSlideInteractions((prev) => ({ ...prev, [currentInteractionKey]: true }));
                            showToast("success", "Caution checkpoint verified. Slide gate unlocked.");
                          }}
                          className={`w-full py-1.5 rounded text-[11px] font-bold transition-default flex items-center justify-center gap-1.5 ${
                            slideInteractions[currentInteractionKey]
                              ? "bg-color-success-bg text-color-success border border-color-success/15"
                              : "bg-brand-gold text-brand-navy hover:shadow-gold-glow"
                          }`}
                        >
                          {slideInteractions[currentInteractionKey] ? (
                            <>
                              <CheckCircle2 size={12} />
                              <span>Caution Verified & Unlocked</span>
                            </>
                          ) : (
                            <span>Acknowledge Hazard Caution</span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ASSESSMENT MODE PANEL */}
              {isAssessmentMode && !showResult && currentQuestion && (
                <div className="space-y-4">
                  <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-5">
                    <div className="space-y-2">
                      <span className="text-[10px] text-brand-teal font-extrabold uppercase tracking-wide">
                        Knowledge Assessment
                      </span>
                      <h4 className="font-display font-bold text-sm text-brand-navy leading-normal">
                        Q: {currentQuestion.question}
                      </h4>
                    </div>

                    {/* Questions options selection */}
                    <div className="space-y-2.5">
                      {currentQuestion.options.map((option, oIdx) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = option === currentQuestion.correctAnswer;
                        let optStyle = "border-color-border-default hover:bg-bg-subtle text-text-primary";

                        if (isSelected) {
                          optStyle = "bg-color-secondary-bg border-color-secondary text-color-secondary font-bold";
                        }
                        if (isAnswerSubmitted) {
                          if (isCorrect) {
                            optStyle = "bg-color-success-bg border-color-success text-color-success font-bold";
                          } else if (isSelected) {
                            optStyle = "bg-color-danger-bg border-color-danger text-color-danger font-bold";
                          } else {
                            optStyle = "opacity-45 border-color-border-subtle text-text-muted";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isAnswerSubmitted}
                            onClick={() => setSelectedOption(option)}
                            className={`w-full p-3 border rounded text-left text-xs transition-default flex items-center justify-between ${optStyle}`}
                          >
                            <span>{option}</span>
                            {isAnswerSubmitted && isCorrect && <span className="text-color-success font-bold">✓ Correct</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback prompt */}
                    {isAnswerSubmitted && (
                      <div
                        className={`p-3.5 rounded border text-[11px] leading-relaxed space-y-1.5 ${
                          selectedOption === currentQuestion.correctAnswer
                            ? "bg-color-success-bg border-color-success/20 text-color-success"
                            : "bg-color-danger-bg border-color-danger/20 text-color-danger"
                        }`}
                      >
                        <p className="font-bold flex items-center gap-1">
                          {selectedOption === currentQuestion.correctAnswer ? (
                            <>
                              <CheckCircle2 size={13} />
                              Correct Answer
                            </>
                          ) : (
                            <>
                              <AlertCircle size={13} />
                              Incorrect Response
                            </>
                          )}
                        </p>
                        <p className="text-[10px] text-text-secondary">{currentQuestion.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* COMPLETION REPORT PANEL */}
              {showResult && (
                <div className="bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-md text-center max-w-md mx-auto space-y-5">
                  {isPassed ? (
                    <div className="space-y-4">
                      <div className="w-16 h-16 rounded-radius-full bg-color-success-bg text-color-success flex items-center justify-center mx-auto border border-color-success/20">
                        <Award size={36} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-lg text-brand-navy">Training Completed Successfully!</h4>
                        <p className="text-xs text-text-muted">
                          You scored <span className="font-bold text-brand-navy">{userScore} / {maxScore} marks</span>.
                        </p>
                        <p className="text-[10px] text-text-muted">
                          Pass requirement: {activeModule.passMarks} marks (Minimum).
                        </p>
                      </div>
                      <div className="bg-color-success-bg/60 p-3 border border-color-success/20 text-color-success rounded text-[10px] font-bold font-mono">
                        AUDITED COMPLIANCE RECORD GENERATED
                      </div>
                      <button
                        onClick={handleClosePlayer}
                        className="w-full py-2 bg-brand-navy text-bg-white hover:opacity-90 rounded-radius-md text-xs font-bold transition-default"
                      >
                        Exit & Return to Dashboard
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 rounded-radius-full bg-color-danger-bg text-color-danger flex items-center justify-center mx-auto border border-color-danger/20">
                        <ShieldAlert size={36} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-lg text-brand-navy">Minimum Score Not Met</h4>
                        <p className="text-xs text-text-muted">
                          You scored <span className="font-bold text-brand-navy">{userScore} / {maxScore} marks</span>.
                        </p>
                        <p className="text-[10px] text-text-muted">
                          Required pass score is {activeModule.passMarks} marks.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleReset}
                          className="flex-1 py-2 bg-brand-gold text-brand-navy hover:shadow-gold-glow font-bold rounded-radius-md text-xs transition-default flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw size={13} />
                          Retake Slides
                        </button>
                        <button
                          onClick={handleClosePlayer}
                          className="flex-1 py-2 bg-bg-surface hover:bg-bg-subtle text-brand-navy font-semibold border border-color-border-default rounded-radius-md text-xs transition-default"
                        >
                          Close Player
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Player Navigation Footer */}
            {!showResult && (
              <div className="bg-bg-surface border-t border-color-border-default p-4 flex items-center justify-between shrink-0">
                {/* 1. Back button */}
                <button
                  onClick={isAssessmentMode ? () => setIsAssessmentMode(false) : handlePrevSlide}
                  disabled={!isAssessmentMode && currentSlideIdx === 0}
                  className="px-3.5 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default text-text-secondary hover:bg-bg-white disabled:opacity-40 disabled:hover:bg-transparent transition-default flex items-center gap-1"
                >
                  <ChevronLeft size={14} />
                  <span>Back</span>
                </button>

                {/* 2. Middle status display */}
                {isAssessmentMode && (
                  <span className="text-[10px] text-text-muted font-bold font-mono">
                    CURRENT SCORE: {userScore} MARKS
                  </span>
                )}

                {/* 3. Next / Submit / complete actions */}
                {!isAssessmentMode ? (
                  currentSlideIdx < activeModule.slides.length - 1 ? (
                    <button
                      onClick={handleNextSlide}
                      className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-teal text-bg-white hover:opacity-90 shadow-sm transition-default flex items-center gap-1 font-bold"
                    >
                      <span>Next Slide</span>
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextSlide}
                      className="px-3.5 py-2 text-xs font-bold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default flex items-center gap-1.5"
                    >
                      <ShieldCheck size={14} />
                      <span>Start Quiz Assessment</span>
                    </button>
                  )
                ) : !isAnswerSubmitted ? (
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!selectedOption}
                    className="px-3.5 py-2 text-xs font-bold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow disabled:opacity-50 disabled:hover:shadow-none transition-default"
                  >
                    Submit Response
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-teal text-bg-white hover:opacity-90 shadow-sm transition-default flex items-center gap-1 font-bold"
                  >
                    <span>
                      {currentQuestionIdx === totalQuestions - 1 ? "Complete Quiz" : "Next Question"}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                )}
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
