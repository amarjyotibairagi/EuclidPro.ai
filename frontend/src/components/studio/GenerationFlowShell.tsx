"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, RefreshCw, AlertTriangle, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";
import Link from "next/link";
import GenerationStepIndicator from "./GenerationStepIndicator";
import IntakeFormStep from "./IntakeFormStep";
import GeneratingStep from "./GeneratingStep";
import CurriculumReviewStep from "./CurriculumReviewStep";
import { getFabricationRequest } from "../../lib/fabrication-api";
import { FabricationRequestDetail } from "../../types/fabrication";
import ToastContainer from "../app-shell/ToastContainer";
import { useToastQueue } from "../../hooks/useToastQueue";

interface GenerationFlowShellProps {
  initialRequestId?: string;
}

export default function GenerationFlowShell({ initialRequestId }: GenerationFlowShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toasts, showToast, dismissToast } = useToastQueue();

  const [requestId, setRequestId] = useState<string | null>(initialRequestId || searchParams.get("requestId") || null);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [detail, setDetail] = useState<FabricationRequestDetail | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [isApproved, setIsApproved] = useState(false);

  // Sync state if URL changes directly
  useEffect(() => {
    const urlId = searchParams.get("requestId");
    if (urlId && urlId !== requestId) {
      const timer = window.setTimeout(() => setRequestId(urlId), 0);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams, requestId]);

  // Load existing request detail (e.g. on direct page navigation or return)
  const loadRequestDetail = useCallback(async (reqId: string) => {
    setIsLoading(true);
    setIsError(false);
    try {
      const response = await getFabricationRequest(reqId);
      setDetail(response);

      if (response.status === "CURRICULUM_REVIEW") {
        setCurrentStep(3);
      } else if (response.status === "FAILED") {
        setIsError(true);
        setErrorMessage("This fabrication request has failed and cannot be resumed.");
      } else if (response.status === "CONTENT_GENERATING" || response.status === "CURRICULUM_APPROVED") {
        setIsApproved(true);
        setCurrentStep(3);
      } else {
        // CURRICULUM_GENERATING
        setCurrentStep(2);
      }
    } catch (err: unknown) {
      setIsError(true);
      setErrorMessage(err instanceof Error ? err.message : "Failed to retrieve the in-progress AI generation detail.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
    if (requestId) {
      loadRequestDetail(requestId);
    } else {
      setDetail(null);
      setCurrentStep(1);
      setIsApproved(false);
    }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [requestId, loadRequestDetail]);

  const handleIntakeSubmitSuccess = (newReqId: string) => {
    setRequestId(newReqId);
    router.replace(`/generate?requestId=${newReqId}`);
    setCurrentStep(2);
  };

  const handleGenerationSuccess = (finalDetail: FabricationRequestDetail) => {
    setDetail(finalDetail);
    setCurrentStep(3);
  };

  const handleRejectSuccess = () => {
    // Reload state which should cycle back to CURRICULUM_GENERATING with poll reset
    if (requestId) {
      loadRequestDetail(requestId);
    }
  };

  const handleApproveSuccess = () => {
    setIsApproved(true);
  };

  const handleReset = () => {
    setRequestId(null);
    setDetail(null);
    setCurrentStep(1);
    setIsApproved(false);
    setIsError(false);
    router.replace("/generate");
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-text-primary pb-16">
      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onClose={dismissToast} />

      {/* Top Header Navigation */}
      <header className="bg-bg-white border-b border-color-border-subtle h-14 px-4 md:px-6 flex items-center justify-between z-30 sticky top-0 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/studio"
            className="p-2 -ml-2 text-text-muted hover:text-brand-navy rounded-radius-sm hover:bg-bg-surface transition-default flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-brand-teal"
            aria-label="Back to Studio Repository"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="h-5 w-[1px] bg-color-border-subtle hidden md:block" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-brand-navy font-display bg-brand-teal/10 px-2 py-0.5 rounded text-brand-teal">
              AI Architect
            </span>
            <span className="text-[11px] font-bold text-text-muted hidden sm:inline">
              Enterprise Course Fabrication Pipeline
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {requestId && (
            <button
              onClick={handleReset}
              className="text-[10px] uppercase font-bold text-brand-teal hover:text-brand-navy border border-brand-teal/20 px-2.5 py-1.5 rounded transition-default flex items-center gap-1 focus:outline-none"
            >
              <RefreshCw size={10} />
              Reset Flow
            </button>
          )}
          <Link
            href="/studio"
            className="text-xs font-bold text-text-muted hover:text-brand-navy transition-default"
          >
            Studio Home
          </Link>
        </div>
      </header>

      {/* Step Stepper */}
      {!isApproved && !isError && !isLoading && (
        <div className="py-6 px-4">
          <GenerationStepIndicator currentStep={currentStep} />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 px-4 md:px-6 py-4 relative">
        {isLoading ? (
          /* Loading State Screen */
          <div className="max-w-md mx-auto py-20 text-center space-y-4">
            <div className="relative inline-flex">
              <Loader2 className="animate-spin text-brand-teal" size={40} />
              <div className="absolute inset-0 bg-brand-teal/5 blur-lg rounded-full" />
            </div>
            <div className="space-y-1.5 animate-pulse">
              <h3 className="text-sm font-bold text-brand-navy">Recovering Fabrication Progress</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Reconnecting with the microservice nodes to sync the status of request {requestId}...
              </p>
            </div>
          </div>
        ) : isError ? (
          /* Error State Screen */
          <div className="max-w-md mx-auto py-16 text-center space-y-5 bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-sm">
            <div className="inline-flex p-3 bg-color-error-bg border border-color-error/20 text-color-error rounded-radius-full">
              <AlertTriangle size={32} />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-brand-navy">Pipeline Inaccessible</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                {errorMessage || "An unrecoverable system exception occurred while communicating with the fabrication service."}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => loadRequestDetail(requestId!)}
                className="w-full py-2 bg-brand-navy text-bg-white hover:bg-brand-teal text-xs font-bold rounded shadow-sm transition-default"
              >
                Retry Server Sync
              </button>
              <button
                onClick={handleReset}
                className="w-full py-2 border border-color-border-default text-brand-navy hover:bg-bg-surface text-xs font-semibold rounded transition-default"
              >
                Return to Form Creation
              </button>
            </div>
          </div>
        ) : isApproved ? (
          /* Approved / Success State (Section 7.3 placeholder) */
          <div className="max-w-lg mx-auto py-16 text-center space-y-6 bg-bg-white border border-color-border-subtle p-8 rounded-radius-md shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-brand-teal/5 rounded-full blur-2xl pointer-events-none" />
            <div className="inline-flex p-3 bg-color-success-bg border border-color-success/15 text-color-success rounded-radius-full">
              <CheckCircle2 size={36} />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-brand-navy uppercase tracking-wider">Curriculum Blueprint Approved</h3>
              <div className="text-xs text-brand-teal font-mono font-bold bg-brand-teal/5 border border-brand-teal/15 py-1 px-3.5 inline-block rounded-radius-full">
                ID: {requestId}
              </div>
              <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto pt-2">
                Slide generation for all sub-modules has been initiated in the background! Euclid&apos;s Content Fabrication Pipeline is now designing slide structures, formatting text layers, and auto-mapping assets.
              </p>
            </div>

            <div className="p-4 bg-bg-surface border border-color-border-subtle rounded-radius-sm space-y-2 text-left">
              <span className="text-[9px] font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={12} className="text-brand-teal" /> Stage 02 Pipeline Preview
              </span>
              <p className="text-[11px] text-text-muted leading-relaxed">
                The slide assembly step is coming in the next release! You&apos;ll soon be able to preview animated slide renderers, adjust theme presets, and export compliance audits.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2 px-4 border border-color-border-default text-brand-navy hover:bg-bg-surface text-xs font-semibold rounded transition-default"
              >
                Create Another Course
              </button>
              <Link
                href="/studio"
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 bg-brand-navy text-bg-white hover:bg-brand-teal hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default"
              >
                Go to Studio Home
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        ) : currentStep === 1 ? (
          <IntakeFormStep onSubmitSuccess={handleIntakeSubmitSuccess} showToast={showToast} />
        ) : currentStep === 2 ? (
          <GeneratingStep
            requestId={requestId!}
            initialTitle={detail?.title || ""}
            onSuccess={handleGenerationSuccess}
            onRetry={handleReset}
            showToast={showToast}
          />
        ) : (
          detail && (
            <CurriculumReviewStep
              detail={detail}
              onApproveSuccess={handleApproveSuccess}
              onRejectSuccess={handleRejectSuccess}
              showToast={showToast}
            />
          )
        )}
      </main>
    </div>
  );
}
