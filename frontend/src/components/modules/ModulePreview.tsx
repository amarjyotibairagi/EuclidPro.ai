"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck, ShieldAlert, Award, RefreshCw, Smartphone, Monitor } from "lucide-react";
import { TrainingModule } from "../../data/modules";

interface ModulePreviewProps {
  module: TrainingModule | null;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToEditor: () => void;
}

export default function ModulePreview({
  module,
  showToast,
  onRedirectToEditor
}: ModulePreviewProps) {
  // Navigation states
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  // Simulation states
  const [isTrainingComplete, setIsTrainingComplete] = useState(false);
  const [isAssessmentMode, setIsAssessmentMode] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [userScore, setUserScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // Viewport simulator mode
  const [viewportMode, setViewportMode] = useState<"mobile" | "desktop">("mobile");

  if (!module) {
    return (
      <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4">
        <h3 className="font-display font-semibold text-lg text-brand-navy">No Module Loaded for Preview</h3>
        <button
          onClick={onRedirectToEditor}
          className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold"
        >
          Return to Editor
        </button>
      </div>
    );
  }

  // Slide navigation
  const handleNextSlide = () => {
    if (currentSlideIdx < module.slides.length - 1) {
      setCurrentSlideIdx(currentSlideIdx + 1);
    } else {
      setIsTrainingComplete(true);
      showToast("info", "Training slides completed! Assessment mode is now unlocked.");
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIdx > 0) {
      setCurrentSlideIdx(currentSlideIdx - 1);
    }
  };

  // Assessment submission
  const handleSubmitAnswer = () => {
    if (!selectedOption) return;

    const currentQuestion = module.questions[currentQuestionIdx];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      setUserScore((prev) => prev + 10);
      showToast("success", "Correct Answer!");
    } else {
      showToast("error", "Incorrect Answer.");
    }
    
    setIsAnswerSubmitted(true);
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);

    if (currentQuestionIdx < module.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleResetAssessment = () => {
    // BR-LC-5: Failed assessment resets training to NOT_STARTED and locks test
    setUserScore(0);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setShowResult(false);
    setIsAssessmentMode(false);
    setIsTrainingComplete(false); // Retake training
    setCurrentSlideIdx(0);
    showToast("warning", "Assessment failed. Training status reset: please review slides to unlock the test.");
  };

  const currentSlide = module.slides[currentSlideIdx];
  const currentQuestion = module.questions[currentQuestionIdx];

  const totalQuestions = module.questions.length;
  const maxScore = totalQuestions * 10;
  const isPassed = userScore >= module.passMarks;

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="card-hover flex flex-col sm:flex-row justify-between sm:items-center bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm gap-3">
        <div>
          <h2 className="font-display font-semibold text-base text-brand-navy">Learner Experience Simulator</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Test training slides, validation gates, and pass marks exactly as learners experience them.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Viewport switcher */}
          <div className="flex items-center bg-bg-surface p-1 border border-color-border-default rounded">
            <button
              onClick={() => setViewportMode("mobile")}
              className={`p-1.5 rounded transition-default ${
                viewportMode === "mobile" ? "bg-color-secondary text-color-text-inverse" : "text-text-secondary"
              }`}
              title="Mobile First View"
            >
              <Smartphone size={15} />
            </button>
            <button
              onClick={() => setViewportMode("desktop")}
              className={`p-1.5 rounded transition-default ${
                viewportMode === "desktop" ? "bg-color-secondary text-color-text-inverse" : "text-text-secondary"
              }`}
              title="Tablet/Desktop View"
            >
              <Monitor size={15} />
            </button>
          </div>
          <button
            onClick={onRedirectToEditor}
            className="h-9 px-3 rounded-radius-sm bg-bg-surface hover:bg-bg-subtle text-brand-navy transition-default text-xs font-semibold"
          >
            Return to Editor
          </button>
        </div>
      </div>

      {/* Simulator Frame */}
      <div className="flex justify-center items-center py-4">
        <div
          className={`bg-brand-charcoal p-4 rounded-3xl shadow-xl transition-all duration-300 border-4 border-brand-charcoal/80 ${
            viewportMode === "mobile"
              ? "w-full max-w-[360px] h-[640px] flex flex-col justify-between"
              : "w-full max-w-[760px] h-[500px] flex flex-col justify-between"
          }`}
        >
          {/* Phone Speaker/Camera notch */}
          {viewportMode === "mobile" && (
            <div className="w-24 h-4 bg-black rounded-full mx-auto mb-2 shrink-0" />
          )}

          {/* Simulator Screen Port */}
          <div className="flex-1 bg-bg-base rounded-2xl overflow-hidden flex flex-col justify-between p-4 relative text-xs">
            
            {/* Top Bar inside player */}
            <div className="flex justify-between items-center border-b border-color-border-subtle pb-2 mb-2 shrink-0">
              <span className="font-bold text-brand-navy truncate max-w-[180px]">{module.title}</span>
              <span className="font-mono text-[9px] text-text-muted">
                {!isAssessmentMode
                  ? `Slide ${currentSlideIdx + 1} of ${module.slides.length}`
                  : `Question ${currentQuestionIdx + 1} of ${totalQuestions}`}
              </span>
            </div>

            {/* Main Content inside player */}
            <div className="flex-1 overflow-y-auto flex flex-col justify-between py-2">
              
              {/* SLIDES PREVIEW STATE */}
              {!isAssessmentMode && !showResult && currentSlide && (
                <div className="space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Render slide heading */}
                    <h3 className="font-display font-bold text-sm text-brand-navy mb-2">
                      {currentSlide.title}
                    </h3>
                    
                    {/* Mock slide media content */}
                    {currentSlide.mediaType !== "none" && (
                      <div className="w-full h-24 bg-bg-subtle border border-color-border-default rounded flex items-center justify-center text-text-muted text-[10px] uppercase font-bold mb-3">
                        [ {currentSlide.mediaType}: {currentSlide.mediaUrl || "Placeholder"} ]
                      </div>
                    )}

                    {/* Slide Body */}
                    <p className="text-text-primary leading-relaxed text-xs">
                      {currentSlide.body}
                    </p>
                  </div>

                  {/* Slide type badges (for diagnostics) */}
                  <div className="pt-2">
                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold bg-color-info-bg text-color-info">
                      Layout: {currentSlide.templateId}
                    </span>
                  </div>
                </div>
              )}

              {/* ASSESSMENT STATE */}
              {isAssessmentMode && !showResult && currentQuestion && (
                <div className="space-y-4 flex-grow flex flex-col justify-between">
                  <div className="space-y-3">
                    <h4 className="font-bold text-brand-navy leading-normal">
                      Q: {currentQuestion.question}
                    </h4>

                    {/* Question Choice buttons */}
                    <div className="space-y-2">
                      {currentQuestion.options.map((opt, oIdx) => {
                        const isSelected = selectedOption === opt;
                        const isCorrect = opt === currentQuestion.correctAnswer;
                        let optionStyle = "border-color-border-default hover:bg-bg-subtle text-text-primary";
                        
                        if (isSelected) {
                          optionStyle = "bg-color-secondary-bg border-color-secondary text-color-secondary font-bold";
                        }
                        if (isAnswerSubmitted) {
                          if (isCorrect) {
                            optionStyle = "bg-color-success-bg border-color-success text-color-success font-bold";
                          } else if (isSelected) {
                            optionStyle = "bg-color-danger-bg border-color-danger text-color-danger font-bold";
                          } else {
                            optionStyle = "opacity-50 border-color-border-subtle text-text-muted";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isAnswerSubmitted}
                            onClick={() => setSelectedOption(opt)}
                            className={`w-full p-2.5 border rounded text-left text-xs transition-default flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {isAnswerSubmitted && isCorrect && <span className="text-color-success">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Feedback Banner */}
                  {isAnswerSubmitted && (
                    <div className={`p-2.5 rounded border text-[10px] leading-relaxed space-y-1 ${
                      selectedOption === currentQuestion.correctAnswer
                        ? "bg-color-success-bg border-color-success/20 text-color-success"
                        : "bg-color-danger-bg border-color-danger/20 text-color-danger"
                    }`}>
                      <p className="font-bold">
                        {selectedOption === currentQuestion.correctAnswer ? "Correct Answer!" : "Incorrect Option Selected."}
                      </p>
                      <p>{currentQuestion.explanation}</p>
                    </div>
                  )}
                </div>
              )}

              {/* FINAL SCORE/RESULT SUMMARY */}
              {showResult && (
                <div className="text-center py-6 space-y-4 my-auto">
                  {isPassed ? (
                    <div className="space-y-3">
                      <div className="w-12 h-12 rounded-radius-full bg-color-success-bg text-color-success flex items-center justify-center mx-auto border border-color-success/20">
                        <Award size={28} />
                      </div>
                      <h4 className="font-display font-bold text-sm text-brand-navy">Passed! Certificate Unlocked</h4>
                      <p className="text-xs text-text-muted">
                        You scored <span className="font-bold text-brand-navy">{userScore} / {maxScore} marks</span> (Pass Mark: {module.passMarks} marks).
                      </p>
                      <div className="bg-color-success-bg p-3 border border-color-success/20 text-color-success rounded text-[10px] font-bold">
                        VALID CERTIFICATE GENERATED (AUDITED)
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-12 h-12 rounded-radius-full bg-color-danger-bg text-color-danger flex items-center justify-center mx-auto border border-color-danger/20">
                        <ShieldAlert size={28} />
                      </div>
                      <h4 className="font-display font-bold text-sm text-brand-navy">Assessment Failed</h4>
                      <p className="text-xs text-text-muted">
                        You scored <span className="font-bold text-brand-navy">{userScore} / {maxScore} marks</span> (Pass Mark: {module.passMarks} marks).
                      </p>
                      <button
                        onClick={handleResetAssessment}
                        className="px-4 py-2 text-xs font-semibold rounded bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow flex items-center justify-center gap-1.5 mx-auto font-bold"
                      >
                        <RefreshCw size={13} /> Retake Slide Session
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Navigation Toolbar inside player */}
            <div className="border-t border-color-border-subtle pt-2 mt-2 flex items-center justify-between shrink-0">
              {/* Slides Mode Navigation */}
              {!isAssessmentMode && !showResult && (
                <>
                  <button
                    onClick={handlePrevSlide}
                    disabled={currentSlideIdx === 0}
                    className="h-8 px-2 rounded hover:bg-bg-subtle disabled:opacity-30 text-brand-navy font-bold flex items-center gap-1"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                  
                  {currentSlideIdx === module.slides.length - 1 ? (
                    <button
                      onClick={handleNextSlide}
                      className="h-8 px-3 rounded bg-brand-gold text-brand-navy font-bold flex items-center gap-1 hover:shadow-gold-glow"
                    >
                      Finish Slide Lesson <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextSlide}
                      className="h-8 px-3 rounded bg-color-secondary text-color-text-inverse font-semibold flex items-center gap-1"
                    >
                      Next Slide <ArrowRight size={14} />
                    </button>
                  )}
                </>
              )}

              {/* Assessment Mode Navigation */}
              {isAssessmentMode && !showResult && (
                <>
                  <div className="text-[10px] text-text-muted font-mono">
                    Score: <span className="font-bold text-brand-navy">{userScore}</span> Marks
                  </div>

                  {!isAnswerSubmitted ? (
                    <button
                      onClick={handleSubmitAnswer}
                      disabled={!selectedOption}
                      className="h-8 px-4 rounded bg-brand-gold text-brand-navy font-bold disabled:opacity-50"
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="h-8 px-4 rounded bg-color-secondary text-color-text-inverse font-semibold flex items-center gap-1.5"
                    >
                      {currentQuestionIdx === totalQuestions - 1 ? "Complete Test" : "Next Question"} <ArrowRight size={14} />
                    </button>
                  )}
                </>
              )}

              {/* Finalized Summary Action */}
              {showResult && isPassed && (
                <button
                  onClick={() => {
                    // Reset to exit
                    setIsAssessmentMode(false);
                    setIsTrainingComplete(false);
                    setCurrentSlideIdx(0);
                    setCurrentQuestionIdx(0);
                    setUserScore(0);
                    setShowResult(false);
                    showToast("success", "Exited simulator preview session.");
                    onRedirectToEditor();
                  }}
                  className="w-full h-9 rounded bg-color-secondary text-color-text-inverse font-semibold flex items-center justify-center gap-1"
                >
                  Exit Preview Mode
                </button>
              )}
            </div>

            {/* Unlocking gate banner overlay for Assessment */}
            {isTrainingComplete && !isAssessmentMode && !showResult && (
              <div className="absolute inset-0 bg-brand-charcoal/90 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center text-color-text-inverse space-y-4">
                <ShieldCheck size={40} className="text-color-success" />
                <div className="space-y-1">
                  <h4 className="font-bold text-sm">Training Session Completed!</h4>
                  <p className="text-[10px] text-text-muted leading-relaxed">
                    Slide gates verified. You are now unlocked to complete the assessment.
                  </p>
                </div>
                <button
                  onClick={() => setIsAssessmentMode(true)}
                  className="px-4 py-2 text-xs font-semibold rounded bg-brand-gold text-brand-navy font-bold shadow-sm hover:shadow-gold-glow transition-default"
                >
                  Unlock & Take Test
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
