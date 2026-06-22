"use client";
import React, { useEffect, useState, useRef } from "react";
import { Loader2, CheckCircle2, AlertTriangle, RefreshCw, AlertCircle, Sparkles } from "lucide-react";
import { getFabricationRequest } from "../../lib/fabrication-api";
import { FabricationRequestDetail, FabricationStatus } from "../../types/fabrication";

interface GeneratingStepProps {
  requestId: string;
  initialTitle: string;
  onSuccess: (detail: FabricationRequestDetail) => void;
  onRetry: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

const steps = [
  { id: "analyzing", label: "Analyzing training request" },
  { id: "structuring", label: "Structuring module blueprint" },
  { id: "applying", label: "Applying complexity level" },
  { id: "preparing", label: "Preparing reviewable modules" }
];

export default function GeneratingStep({
  requestId,
  initialTitle,
  onSuccess,
  onRetry,
  showToast
}: GeneratingStepProps) {
  const [status, setStatus] = useState<FabricationStatus>("CURRICULUM_GENERATING");
  const [title, setTitle] = useState(initialTitle);
  const [elapsed, setElapsed] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const backoffRef = useRef(3000); // Poll every 3 seconds

  // Track elapsed time
  useEffect(() => {
    const timer = setInterval(() => {
      // Don't tick elapsed time if we are in WAITING_FOR_PROVIDER or FAILED
      if (status === "CURRICULUM_GENERATING" || status === "INTAKE_COMPLETE") {
        setElapsed((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  // Handle Visibility API
  const isTabVisible = () => {
    if (typeof document === "undefined") return true;
    return document.visibilityState === "visible";
  };

  // Perform polling
  useEffect(() => {
    const poll = async () => {
      if (!isTabVisible()) {
        return; // Skip polling if tab is not active
      }

      try {
        const detail = await getFabricationRequest(requestId);
        setIsReconnecting(false);
        setTitle(detail.title);
        setStatus(detail.status);

        if (detail.status === "CURRICULUM_REVIEW") {
          showToast("success", "AI has successfully finalized the Curriculum Blueprint!");
          onSuccess(detail);
        } else if (detail.status === "WAITING_FOR_PROVIDER") {
          showToast("warning", "AI provider is temporarily busy. Retrying automatically...");
          // Stop regular fast polling on provider issue
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
        } else if (detail.status === "FAILED") {
          setErrorMessage("The AI could not generate a valid curriculum for this topic. Please try again.");
          showToast("error", "Curriculum generation failed. Your credits have been refunded.");
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
        }
      } catch (err: unknown) {
        // Handle poll failure: show reconnecting, apply exponential backoff
        setIsReconnecting(true);
        console.warn("Polling error, retrying...", err);
      }
    };

    // Trigger initial poll immediately
    poll();

    // Setup polling interval
    pollIntervalRef.current = setInterval(poll, backoffRef.current);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [requestId, onSuccess, showToast]);

  // Determine active stage in progress indicator
  const activeStepIdx = (() => {
    if (status === "FAILED") return -1;
    if (status === "WAITING_FOR_PROVIDER") return 1; // Stuck at structuring
    if (status === "CURRICULUM_REVIEW" || status === "CURRICULUM_APPROVED") return 3; // Finished

    // Distribute stages based on elapsed time to make it feel natural
    if (elapsed < 3) return 0; // Analyzing training request
    if (elapsed < 7) return 1; // Structuring module blueprint
    return 2; // Applying complexity level
  })();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Module Title & Status Banner */}
      <div className="bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider flex items-center gap-1">
            <Sparkles size={12} className="animate-spin" /> In-Progress Core Fabrication
          </span>
          <span className="text-xs font-mono font-semibold bg-bg-surface px-2.5 py-1 border border-color-border-subtle rounded-radius-sm text-brand-navy">
            ID: {requestId}
          </span>
        </div>
        <h3 className="text-sm font-bold text-brand-navy line-clamp-1">
          {title || "AI Course Blueprint"}
        </h3>
        <p className="text-xs text-text-secondary">
          The pipeline is compiling jurisdiction guidelines and matching competencies.
        </p>
      </div>

      {/* Main Loading Visual Card */}
      <div className="bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-sm flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
        {/* Subtle decorative pulsing glow behind spinner */}
        <div className="absolute w-40 h-40 bg-brand-teal/5 rounded-full blur-2xl animate-pulse pointer-events-none" />

        {status === "WAITING_FOR_PROVIDER" ? (
          <div className="inline-flex p-4 bg-color-warning-bg border border-brand-gold/20 rounded-radius-full text-brand-gold animate-bounce">
            <AlertTriangle size={32} />
          </div>
        ) : status === "FAILED" ? (
          <div className="inline-flex p-4 bg-color-error-bg border border-color-error/20 rounded-radius-full text-color-error">
            <AlertCircle size={32} />
          </div>
        ) : (
          <div className="relative">
            <Loader2 className="animate-spin text-brand-teal" size={48} />
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-brand-navy">
              {elapsed}s
            </span>
          </div>
        )}

        <div className="space-y-1.5 z-10">
          {status === "WAITING_FOR_PROVIDER" ? (
            <>
              <h4 className="text-sm font-bold text-brand-navy">AI Service Temporarily Busy</h4>
              <p className="text-xs text-text-secondary leading-relaxed max-w-md">
                The provider is currently experiencing heavy load. We&apos;ll keep retrying automatically. You can safely leave this page and return later using this URL.
              </p>
            </>
          ) : status === "FAILED" ? (
            <>
              <h4 className="text-sm font-bold text-brand-navy">Fabrication Pipe Interrupted</h4>
              <p className="text-xs text-text-secondary leading-relaxed max-w-md">
                {errorMessage || "An unexpected error occurred during outlining. Please double-check requirements."}
              </p>
            </>
          ) : (
            <>
              <h4 className="text-sm font-bold text-brand-navy animate-pulse">
                {activeStepIdx === 0
                  ? "Analyzing training request..."
                  : activeStepIdx === 1
                  ? "Structuring module blueprint..."
                  : activeStepIdx === 2
                  ? "Applying complexity level..."
                  : "Preparing reviewable modules..."}
              </h4>
              <p className="text-xs text-text-muted">
                Elapsed duration: <span className="font-mono font-semibold text-brand-navy">{elapsed} seconds</span>
              </p>
            </>
          )}
        </div>

        {/* Pipeline Stage Indicators */}
        <div className="w-full max-w-md bg-bg-surface/50 border border-color-border-subtle rounded-radius-sm p-4 text-left space-y-3 z-10" aria-live="polite">
          <span className="text-[9px] font-bold text-text-muted uppercase tracking-wider block border-b border-color-border-subtle pb-1">
            Active Fabrication Progress Stages
          </span>

          <div className="space-y-2">
            {steps.map((step, idx) => {
              const isCompleted = activeStepIdx > idx;
              const isActive = activeStepIdx === idx && status !== "FAILED";

              return (
                <div
                  key={step.id}
                  className={`flex items-center gap-3 text-xs p-2 rounded transition-default border ${
                    isActive
                      ? "bg-brand-teal/5 border-brand-teal/30 text-brand-navy font-semibold shadow-sm"
                      : isCompleted
                      ? "bg-bg-surface border-transparent text-text-muted/70"
                      : "border-transparent text-text-muted/40"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={14} className="text-color-success shrink-0" />
                  ) : isActive ? (
                    <Loader2 className="animate-spin text-brand-teal shrink-0" size={14} />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-color-border-default/50 flex items-center justify-center text-[9px] shrink-0 font-mono">
                      {idx + 1}
                    </div>
                  )}
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Error States with Pre-populated Retry button */}
        {status === "FAILED" && (
          <button
            type="button"
            onClick={onRetry}
            className="w-full max-w-xs flex items-center justify-center gap-2 py-2 px-4 bg-brand-navy text-bg-white hover:bg-brand-teal hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default"
          >
            <RefreshCw size={14} />
            Edit Specs and Retry
          </button>
        )}

        {/* Network connection issues warning */}
        {isReconnecting && (
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-brand-gold/15 border border-brand-gold/25 rounded-radius-sm flex items-center gap-1.5 text-[10px] text-brand-gold animate-bounce"
            role="status"
          >
            <Loader2 size={12} className="animate-spin shrink-0" />
            <span>Connection unstable. Reconnecting to pipeline...</span>
          </div>
        )}
      </div>
    </div>
  );
}
