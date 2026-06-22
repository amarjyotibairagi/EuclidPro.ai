"use client";
import React, { useState, useMemo } from "react";
import { Cpu, Loader2, Sparkles, Building2, Landmark, Clock, FileEdit } from "lucide-react";
import { IntakeFormInput } from "../../types/fabrication";
import { submitFabricationRequest, mockJurisdictions } from "../../lib/fabrication-api";
import CreditEstimatePanel from "./CreditEstimatePanel";

interface IntakeFormStepProps {
  onSubmitSuccess: (requestId: string, creditBalance: number, estimatedCreditCost: number) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

interface FormErrors {
  title?: string;
  jurisdiction?: string;
  industry?: string;
  duration?: string;
  orgRequirements?: string;
}

export default function IntakeFormStep({ onSubmitSuccess, showToast }: IntakeFormStepProps) {
  const [title, setTitle] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [industry, setIndustry] = useState("");
  const [durationMode, setDurationMode] = useState<"auto" | "custom">("auto");
  const [customDuration, setCustomDuration] = useState<number>(30); // Default custom 30 mins
  const [orgRequirements, setOrgRequirements] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSufficientCredits, setHasSufficientCredits] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  // Stub credit balance
  const balance = 240;

  // Calculate estimated sub-modules
  const estimatedSubModules = useMemo(() => {
    if (durationMode === "auto") {
      return 4;
    }
    // Assume 1 sub-module per 7-8 minutes of duration, min 1, max 10
    return Math.max(1, Math.min(10, Math.ceil(customDuration / 7)));
  }, [durationMode, customDuration]);

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim() || title.length < 5 || title.length > 120) {
      newErrors.title = "Module title is required and must be between 5 and 120 characters.";
    }

    if (!jurisdiction) {
      newErrors.jurisdiction = "Jurisdiction context is required.";
    }

    if (!industry.trim() || industry.length > 100) {
      newErrors.industry = "Industry context is required and must be 100 characters or less.";
    }

    if (durationMode === "custom") {
      if (!customDuration || customDuration < 10 || customDuration > 180 || customDuration % 5 !== 0) {
        newErrors.duration = "Custom duration must be between 10 and 180 minutes in 5-minute increments.";
      }
    }

    if (orgRequirements.length > 800) {
      newErrors.orgRequirements = "Organization-specific requirements must be 800 characters or less.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast("error", "Please fix form validation errors before generating.");
      return;
    }

    if (!hasSufficientCredits) {
      showToast("error", "Cannot proceed due to insufficient credits. Please top up your account.");
      return;
    }

    setIsSubmitting(true);
    showToast("info", "Submitting fabrication request configuration...");

    try {
      const payload: IntakeFormInput = {
        title,
        targetCompetencyIds: [],
        jurisdiction,
        industry,
        orgRequirements: orgRequirements.trim() || undefined,
        estimatedDurationMinutes: durationMode === "custom" ? customDuration : undefined
      };

      const result = await submitFabricationRequest(payload);
      showToast("success", "AI Design pipeline successfully initiated!");
      onSubmitSuccess(result.requestId, result.creditBalance, result.estimatedCreditCost);
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Failed to submit fabrication request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Intro Header Card */}
      <div className="bg-bg-white dark:bg-[#1a1b1e] border border-color-border-subtle dark:border-slate-800 p-5 rounded-radius-md shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-brand-teal/5 rounded-full blur-xl pointer-events-none" />
        <h3 className="font-display font-semibold text-sm text-brand-navy dark:text-white mb-1.5 flex items-center gap-1.5">
          <Sparkles className="text-brand-teal shrink-0" size={18} />
          Create Course Module with V2 AI Architect
        </h3>
        <p className="text-xs text-text-secondary dark:text-slate-400 leading-relaxed max-w-2xl">
          Instantly formulate specialized microlearning, workplace standards, or critical compliance outlines tailored to jurisdiction constraints and required organizational outcomes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-bg-white dark:bg-[#1a1b1e] border border-color-border-subtle dark:border-slate-800 p-6 rounded-radius-md shadow-sm space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-white border-b border-color-border-subtle dark:border-slate-800 pb-2 flex items-center gap-1.5">
          <FileEdit size={14} className="text-brand-navy dark:text-white shrink-0" />
          Fabrication Specifications
        </h4>

        <div className="space-y-4">
          {/* Module Title */}
          <div>
            <label htmlFor="title-input" className="text-[10px] font-bold text-brand-navy dark:text-slate-300 uppercase block mb-1">
              Module Title <span className="text-color-error">*</span>
            </label>
            <input
              id="title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. California Workplace Harassment Prevention"
              disabled={isSubmitting}
              maxLength={120}
              aria-describedby={errors.title ? "title-error" : undefined}
              className={`w-full h-10 px-3 bg-slate-50 dark:bg-slate-900 border ${
                errors.title ? "border-color-error" : "border-slate-300 dark:border-slate-800"
              } rounded-radius-sm text-sm text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-teal`}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.title ? (
                <span id="title-error" className="text-[10px] text-color-error font-medium" role="alert">
                  {errors.title}
                </span>
              ) : (
                <span className="text-[10px] text-text-muted">Enter a clear, compliance-friendly name.</span>
              )}
              <span className="text-[10px] text-text-muted font-mono">{title.length}/120</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Jurisdiction Select */}
            <div>
              <label htmlFor="jurisdiction-select" className="text-[10px] font-bold text-brand-navy dark:text-slate-300 uppercase block mb-1">
                Regulatory Jurisdiction <span className="text-color-error">*</span>
              </label>
              <div className="relative">
                <select
                  id="jurisdiction-select"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  disabled={isSubmitting}
                  aria-describedby={errors.jurisdiction ? "jurisdiction-error" : undefined}
                  className={`w-full h-10 px-3 pr-8 bg-slate-50 dark:bg-slate-900 border ${
                    errors.jurisdiction ? "border-color-error" : "border-slate-300 dark:border-slate-800"
                  } rounded-radius-sm text-xs text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-teal appearance-none`}
                >
                  <option value="">-- Choose Jurisdiction --</option>
                  {mockJurisdictions.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                  <Landmark size={14} />
                </div>
              </div>
              {errors.jurisdiction && (
                <span id="jurisdiction-error" className="text-[10px] text-color-error font-medium block mt-1" role="alert">
                  {errors.jurisdiction}
                </span>
              )}
            </div>

            {/* Industry context */}
            <div>
              <label htmlFor="industry-input" className="text-[10px] font-bold text-brand-navy dark:text-slate-300 uppercase block mb-1">
                Industry Context <span className="text-color-error">*</span>
              </label>
              <div className="relative">
                <input
                  id="industry-input"
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g. Retail, Grid Power, Construction"
                  disabled={isSubmitting}
                  maxLength={100}
                  aria-describedby={errors.industry ? "industry-error" : undefined}
                  className={`w-full h-10 pl-3 pr-8 bg-slate-50 dark:bg-slate-900 border ${
                    errors.industry ? "border-color-error" : "border-slate-300 dark:border-slate-800"
                  } rounded-radius-sm text-sm text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-teal`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                  <Building2 size={14} />
                </div>
              </div>
              {errors.industry && (
                <span id="industry-error" className="text-[10px] text-color-error font-medium block mt-1" role="alert">
                  {errors.industry}
                </span>
              )}
            </div>
          </div>

          {/* Estimated Duration */}
          <div>
            <label className="text-[10px] font-bold text-brand-navy dark:text-slate-300 uppercase block mb-1">
              Estimated Course Duration
            </label>
            <div className="grid grid-cols-2 gap-3 mb-2.5">
              <label
                className={`flex items-center justify-center gap-2 py-2 px-3 border rounded-radius-sm text-xs font-semibold cursor-pointer select-none transition-default ${
                  durationMode === "auto"
                    ? "bg-brand-navy text-bg-white border-brand-navy"
                    : "bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-800 text-brand-navy dark:text-white"
                }`}
              >
                <input
                  type="radio"
                  name="duration-mode"
                  checked={durationMode === "auto"}
                  onChange={() => setDurationMode("auto")}
                  className="sr-only"
                  disabled={isSubmitting}
                />
                <Clock size={14} />
                <span>Auto Estimate (4 Modules)</span>
              </label>

              <label
                className={`flex items-center justify-center gap-2 py-2 px-3 border rounded-radius-sm text-xs font-semibold cursor-pointer select-none transition-default ${
                  durationMode === "custom"
                    ? "bg-brand-navy text-bg-white border-brand-navy"
                    : "bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-800 text-brand-navy dark:text-white"
                }`}
              >
                <input
                  type="radio"
                  name="duration-mode"
                  checked={durationMode === "custom"}
                  onChange={() => setDurationMode("custom")}
                  className="sr-only"
                  disabled={isSubmitting}
                />
                <FileEdit size={14} />
                <span>Custom Minutes</span>
              </label>
            </div>

            {durationMode === "custom" && (
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 p-3 rounded-radius-sm space-y-2">
                <div className="flex items-center justify-between text-xs text-brand-navy dark:text-slate-300 font-semibold">
                  <label htmlFor="duration-slider">Target duration (minutes):</label>
                  <span className="font-mono text-brand-teal text-sm">{customDuration} mins</span>
                </div>
                <input
                  id="duration-slider"
                  type="range"
                  min="10"
                  max="180"
                  step="5"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(Number(e.target.value))}
                  disabled={isSubmitting}
                  className="w-full accent-brand-teal cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded"
                />
                <div className="flex justify-between text-[9px] text-text-muted font-mono px-0.5">
                  <span>10m</span>
                  <span>45m</span>
                  <span>90m</span>
                  <span>135m</span>
                  <span>180m</span>
                </div>
                {errors.duration && (
                  <span className="text-[10px] text-color-error font-medium block mt-1" role="alert">
                    {errors.duration}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Org Requirements */}
          <div>
            <label htmlFor="org-reqs" className="text-[10px] font-bold text-brand-navy dark:text-slate-300 uppercase block mb-1">
              Organization-Specific Requirements / Scope Adjustments
            </label>
            <textarea
              id="org-reqs"
              value={orgRequirements}
              onChange={(e) => setOrgRequirements(e.target.value)}
              placeholder="e.g. Focus specifically on supervisors' proactive reporting. Must include SB 1343 compliance definitions for temporary workers and full-time remote roles."
              disabled={isSubmitting}
              maxLength={800}
              rows={3}
              aria-describedby={errors.orgRequirements ? "org-reqs-error" : undefined}
              className={`w-full p-3 bg-slate-50 dark:bg-slate-900 border ${
                errors.orgRequirements ? "border-color-error" : "border-slate-300 dark:border-slate-800"
              } rounded-radius-sm text-xs text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none`}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.orgRequirements ? (
                <span id="org-reqs-error" className="text-[10px] text-color-error font-medium" role="alert">
                  {errors.orgRequirements}
                </span>
              ) : (
                <span className="text-[10px] text-text-muted">Describe specific guidelines, policies, or topics the AI should prioritize.</span>
              )}
              <span className="text-[10px] text-text-muted font-mono">{orgRequirements.length}/800</span>
            </div>
          </div>
        </div>

        {/* Credit Estimate */}
        <CreditEstimatePanel
          estimatedSubModules={estimatedSubModules}
          balance={balance}
          onValidationChange={setHasSufficientCredits}
        />

        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitting || !hasSufficientCredits}
          className="w-full h-11 flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-navy text-bg-white hover:bg-brand-teal hover:shadow-teal-glow text-xs font-bold rounded shadow-sm transition-default disabled:opacity-40 disabled:hover:bg-brand-navy disabled:hover:shadow-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin shrink-0" size={16} />
              Initializing Content Fabrication...
            </>
          ) : (
            <>
              <Cpu size={16} className="shrink-0" />
              Generate Curriculum Blueprint
            </>
          )}
        </button>
      </form>
    </div>
  );
}
