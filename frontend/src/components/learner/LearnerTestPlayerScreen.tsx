"use client";
import React, { useState } from "react";
import { Award, AlertTriangle, CheckCircle, ArrowRight, RefreshCw, Star } from "lucide-react";
import { NavItem } from "../../types/navigation";

interface LearnerTestPlayerScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  certsPageItem?: NavItem;
}

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIdx: number;
}

export default function LearnerTestPlayerScreen({
  showToast,
  onPageChange,
  certsPageItem
}: LearnerTestPlayerScreenProps) {
  const [gameState, setGameState] = useState<"intro" | "quiz" | "result">("intro");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const questions: Question[] = [
    {
      id: 1,
      text: "What is the standard renewal frequency for a High-Risk site operations authorization?",
      options: [
        "90 days",
        "180 days",
        "365 days",
        "2 years"
      ],
      correctAnswerIdx: 1
    },
    {
      id: 2,
      text: "Which document must be completed and authorized before performing operations on high-voltage grid infrastructures?",
      options: [
        "Standard Shift Check Log",
        "Team Safety Attendance Record",
        "Permit to Work (PTW) Certificate",
        "Platform Configuration Baseline"
      ],
      correctAnswerIdx: 2
    },
    {
      id: 3,
      text: "Under EuclidPro compliance thresholds, how are certifications in 'Expiring' state defined?",
      options: [
        "Certifications that expire in less than 30 days",
        "Certifications that are undergoing localized translation",
        "Certifications that have been revoked by the Assessor Manager",
        "Certifications that have exceeded their 365-day grace window"
      ],
      correctAnswerIdx: 0
    }
  ];

  const handleStart = () => {
    setCurrentQuestionIdx(0);
    setSelectedAnswerIdx(null);
    setScore(0);
    setGameState("quiz");
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAnswerIdx === null) {
      showToast("error", "Please select an answer to proceed.");
      return;
    }

    const currentQuestion = questions[currentQuestionIdx];
    const isCorrect = selectedAnswerIdx === currentQuestion.correctAnswerIdx;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedAnswerIdx(null);
    } else {
      setGameState("result");
      showToast("success", "Evaluation submitted successfully.");
    }
  };

  const scorePercentage = Math.round((score / questions.length) * 100);
  const isPassed = scorePercentage >= 70;

  const handleGoToCertificates = () => {
    if (certsPageItem) {
      onPageChange(certsPageItem);
    } else {
      window.location.hash = "workspace=learner_app&page=ln_certificates";
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pt-4">
      
      {gameState === "intro" && (
        <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-5">
          <div className="text-center space-y-3">
            <div className="inline-flex p-3 bg-brand-gold/10 rounded-radius-full text-brand-gold">
              <Award size={32} />
            </div>
            <h2 className="font-display font-bold text-lg text-brand-navy">
              Regulatory Compliance Evaluation Test
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              This evaluation is the formal assessment component for your Workplace Safety Essentials qualification. You will be asked {questions.length} questions regarding operational compliance parameters.
            </p>
          </div>

          <div className="p-4 bg-bg-surface border border-color-border-subtle rounded-radius-sm space-y-2 text-xs text-text-secondary">
            <div className="flex justify-between border-b border-color-border-subtle pb-1">
              <span>Evaluation Prerequisite:</span>
              <span className="font-bold text-brand-navy">Workplace Safety Essentials Course</span>
            </div>
            <div className="flex justify-between border-b border-color-border-subtle pb-1">
              <span>Required Score to Pass:</span>
              <span className="font-bold text-brand-navy">70% (2/3 correct)</span>
            </div>
            <div className="flex justify-between pb-1">
              <span>Est. Duration:</span>
              <span className="font-bold text-brand-navy">5 minutes</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
          >
            Start Evaluation
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {gameState === "quiz" && (
        <form onSubmit={handleNext} className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-5">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold text-text-secondary">
              <span>EVALUATION PROGRESS</span>
              <span>QUESTION {currentQuestionIdx + 1} OF {questions.length}</span>
            </div>
            <div className="w-full bg-color-border-subtle h-2 rounded-radius-full overflow-hidden">
              <div
                className="bg-brand-teal h-2 rounded-radius-full transition-all duration-300"
                style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Text */}
          <div className="p-4 bg-bg-surface border border-color-border-subtle rounded-radius-sm">
            <span className="text-[10px] font-bold text-brand-teal block mb-1">COMPETENCY TOPIC</span>
            <p className="text-sm font-semibold text-brand-navy leading-relaxed">
              {questions[currentQuestionIdx].text}
            </p>
          </div>

          {/* Answers Options */}
          <div className="space-y-2">
            {questions[currentQuestionIdx].options.map((opt, idx) => {
              const isSelected = selectedAnswerIdx === idx;
              return (
                <label
                  key={idx}
                  className={`flex items-start gap-3 p-3.5 border rounded-radius-sm cursor-pointer transition-default ${
                    isSelected
                      ? "bg-brand-teal/5 border-brand-teal text-brand-navy font-semibold shadow-sm"
                      : "border-color-border-default hover:bg-bg-subtle/50 text-text-secondary"
                  }`}
                >
                  <input
                    type="radio"
                    name="quiz-answer"
                    checked={isSelected}
                    onChange={() => setSelectedAnswerIdx(idx)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 rounded-radius-full border shrink-0 mt-0.5 flex items-center justify-center ${
                      isSelected
                        ? "border-brand-teal"
                        : "border-color-border-default"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2 h-2 rounded-radius-full bg-brand-teal" />
                    )}
                  </div>
                  <span className="text-xs leading-tight">{opt}</span>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
          >
            {currentQuestionIdx === questions.length - 1 ? "Submit Test Evaluation" : "Next Question"}
            <ArrowRight size={14} />
          </button>
        </form>
      )}

      {gameState === "result" && (
        <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
          <div className="text-center space-y-3">
            {isPassed ? (
              <div className="inline-flex p-3 bg-color-success-bg text-color-success rounded-radius-full border border-color-success/15">
                <CheckCircle size={36} />
              </div>
            ) : (
              <div className="inline-flex p-3 bg-color-error-bg text-color-danger rounded-radius-full border border-color-danger/15">
                <AlertTriangle size={36} />
              </div>
            )}
            <h2 className="font-display font-bold text-lg text-brand-navy">
              {isPassed ? "Evaluation Passed!" : "Evaluation Failed"}
            </h2>
            <div className="inline-block px-4 py-1.5 bg-bg-surface border border-color-border-subtle rounded text-sm font-bold font-mono text-brand-navy">
              Your Score: {scorePercentage}% ({score}/{questions.length} Correct)
            </div>
          </div>

          {isPassed ? (
            <div className="p-4 bg-color-success-bg/40 border border-color-success/15 rounded-radius-md space-y-3">
              <span className="text-xs font-bold text-brand-navy flex items-center gap-1.5">
                <Star size={14} className="text-brand-gold fill-brand-gold" />
                Certificate Qualification Eligible
              </span>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                Congratulations! You scored {scorePercentage}%, meeting the passing threshold. Your performance evaluation results have been logged and mapped to your workspace profile. You are now authorized to download your official qualification certificate.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-color-error-bg/40 border border-color-danger/15 rounded-radius-md space-y-2">
              <span className="text-xs font-bold text-brand-navy">
                Passing Threshold Not Met
              </span>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                You scored {scorePercentage}%, which is below the required passing index of 70%. Please review the regulatory compliance learning materials and attempt the evaluation test again.
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleStart}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
            >
              <RefreshCw size={14} />
              Retake Test
            </button>
            {isPassed && (
              <button
                type="button"
                onClick={handleGoToCertificates}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
              >
                Go to Certificates
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
