"use client";
import React, { useState, useEffect, useRef } from "react";
import { X, AlertTriangle, Loader2 } from "lucide-react";
import { rejectCurriculum } from "../../lib/fabrication-api";

interface CurriculumRejectFormProps {
  isOpen: boolean;
  requestId: string;
  courseTitle: string;
  subModulesCount: number;
  onClose: () => void;
  onRejectSuccess: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CurriculumRejectForm({
  isOpen,
  requestId,
  courseTitle,
  subModulesCount,
  onClose,
  onRejectSuccess,
  showToast
}: CurriculumRejectFormProps) {
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea when modal opens
  useEffect(() => {
    if (isOpen) {
      const resetTimer = window.setTimeout(() => {
        setFeedback("");
        setError(null);
      }, 0);
      const focusTimer = window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
      return () => {
        window.clearTimeout(resetTimer);
        window.clearTimeout(focusTimer);
      };
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) {
      setError("Please provide feedback detailing what adjustments are required.");
      return;
    }

    if (feedback.length > 800) {
      setError("Rejection notes cannot exceed 800 characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await rejectCurriculum(requestId, feedback.trim());
      showToast("info", "Redesigning curriculum with your feedback...");
      onRejectSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit rejection request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-title"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div
        className="bg-bg-white border border-color-border-subtle rounded-radius-md max-w-lg w-full shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-color-border-subtle flex items-center justify-between bg-bg-surface">
          <div className="flex items-center gap-2 text-color-error font-semibold text-xs uppercase tracking-wider">
            <AlertTriangle size={16} />
            <span id="reject-title">Reject and Redesign</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-brand-navy focus:outline-none transition-default"
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Summary */}
          <div className="p-3.5 bg-bg-surface/60 border border-color-border-subtle rounded-radius-sm space-y-1.5 text-xs">
            <span className="text-[10px] font-bold text-text-muted uppercase block">REJECTING BLUEPRINT SPEC</span>
            <div className="text-brand-navy font-bold">{courseTitle}</div>
            <div className="text-text-secondary">{subModulesCount} sub-modules compiled</div>
          </div>

          {/* Feedback field */}
          <div className="space-y-1">
            <label htmlFor="reject-feedback" className="text-[10px] font-bold text-brand-navy uppercase block">
              What should change? <span className="text-color-error">*</span>
            </label>
            <textarea
              id="reject-feedback"
              ref={textareaRef}
              value={feedback}
              onChange={(e) => {
                setFeedback(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Explain what was wrong with the curriculum, what topics were missed, or how the sequence/objectives should be adapted..."
              disabled={isSubmitting}
              maxLength={800}
              rows={4}
              required
              aria-describedby={error ? "feedback-error" : "feedback-hint"}
              className={`w-full p-3 bg-color-bg-input border ${
                error ? "border-color-error" : "border-color-border-default"
              } rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none`}
            />
            <div className="flex justify-between items-center text-[10px] text-text-muted">
              <span id="feedback-hint">Explain instructions for the re-generation pipeline.</span>
              <span className="font-mono">{feedback.length}/800</span>
            </div>
            {error && (
              <span id="feedback-error" className="text-[10px] text-color-error font-medium block mt-1" role="alert">
                {error}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-color-border-subtle">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-color-border-default hover:bg-bg-surface text-brand-navy text-xs font-semibold rounded transition-default"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !feedback.trim()}
              className="flex items-center gap-1.5 px-4 py-2 bg-color-error text-bg-white hover:bg-color-error/95 font-semibold text-xs rounded shadow-sm transition-default disabled:opacity-40"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={12} className="animate-spin" />
                  Submitting Feedback...
                </>
              ) : (
                "Reject and Re-generate"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
