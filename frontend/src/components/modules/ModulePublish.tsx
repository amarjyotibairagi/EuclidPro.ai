"use client";

import React, { useState } from "react";
import { CheckCircle, AlertTriangle, Key, Layers, FileCheck } from "lucide-react";
import { TrainingModule } from "../../data/modules";

interface ModulePublishProps {
  module: TrainingModule | null;
  onPublishModule: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToRepository: () => void;
}

export default function ModulePublish({
  module,
  onPublishModule,
  showToast,
  onRedirectToRepository
}: ModulePublishProps) {
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [hasAcknowledgedWarnings, setHasAcknowledgedWarnings] = useState(false);

  if (!module) {
    return (
      <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4">
        <h3 className="font-display font-semibold text-lg text-brand-navy">No Module Loaded for Publishing</h3>
        <button
          onClick={onRedirectToRepository}
          className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold"
        >
          Return to Repository
        </button>
      </div>
    );
  }

  // Pre-publishing checks
  const slideCount = module.slides.length;
  const quizCount = module.questions.length;
  const totalMarks = quizCount * 10;
  const passMarks = module.passMarks;

  const isSlideCountValid = slideCount >= 2;
  const isQuizCountValid = quizCount >= 1;
  const isPassMarkValid = passMarks > 0 && passMarks <= totalMarks;
  const hasMultipleLanguages = module.languagesEnabled.length > 1;

  // Compilation Warnings (BR-MOD-6: allow publishing with readiness warnings like missing audio/translations but surface them)
  const warnings: string[] = [];
  if (slideCount < 3) {
    warnings.push(`Module only contains ${slideCount} slides. Standard course recommendation is 3-10 slides.`);
  }
  if (!hasMultipleLanguages) {
    warnings.push("No additional localized language overlays are enabled. Learners will only receive the default source language (English).");
  }
  if (module.slides.some((s) => s.mediaType === "none")) {
    warnings.push("One or more training slides do not contain attached visual media/video assets.");
  }

  const hasErrors = !isSlideCountValid || !isQuizCountValid || !isPassMarkValid;

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (hasErrors) {
      showToast("error", "Cannot publish: Blocked by compilation errors.");
      return;
    }

    if (warnings.length > 0 && !hasAcknowledgedWarnings) {
      showToast("error", "Please acknowledge compilation warnings before publishing.");
      return;
    }

    // Mock password check: require 'admin123' or 'password' to simulate credentials validation (BR-MOD-5)
    if (!password.trim()) {
      setPasswordError("Password verification is required.");
      return;
    } else if (password !== "admin123" && password !== "password") {
      setPasswordError("Publisher credentials verification failed. Check credentials.");
      showToast("error", "Incorrect password. (Hint: use 'admin123' for simulator)");
      return;
    }

    onPublishModule(module.id);
    showToast("success", `Training module "${module.title}" published! Immutable version draft released.`);
    onRedirectToRepository();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        <div className="border-b border-color-border-subtle pb-3">
          <h2 className="font-display font-semibold text-base text-brand-navy">
            Publish Module Compile & Release
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Compile the draft into an immutable published version and notify the workforce.
          </p>
        </div>

        {/* Readiness Checklist Grid */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-brand-navy uppercase tracking-wider">Syllabus Compiler Readiness Checks</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Slide Count */}
            <div className={`p-4 border rounded-radius-sm flex items-start gap-3 ${
              isSlideCountValid ? "bg-color-success-bg border-color-success/20 text-color-success" : "bg-color-danger-bg border-color-danger/20 text-color-danger"
            }`}>
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-brand-navy">Slides Sufficiency</p>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Contains {slideCount} slide(s) (Minimum: 2)
                </p>
              </div>
            </div>

            {/* Quizzes count */}
            <div className={`p-4 border rounded-radius-sm flex items-start gap-3 ${
              isQuizCountValid ? "bg-color-success-bg border-color-success/20 text-color-success" : "bg-color-danger-bg border-color-danger/20 text-color-danger"
            }`}>
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-brand-navy">Assessment Sufficiency</p>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Contains {quizCount} quiz item(s) (Minimum: 1)
                </p>
              </div>
            </div>

            {/* Pass Marks validation */}
            <div className={`p-4 border rounded-radius-sm flex items-start gap-3 ${
              isPassMarkValid ? "bg-color-success-bg border-color-success/20 text-color-success" : "bg-color-danger-bg border-color-danger/20 text-color-danger"
            }`}>
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-brand-navy">Score Bounds Validation</p>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Pass Mark: {passMarks} Marks / Total: {totalMarks} Marks (Enforced passMarks &le; totalMarks)
                </p>
              </div>
            </div>

            {/* Languages check */}
            <div className="p-4 border rounded-radius-sm bg-color-info-bg border-color-info/20 text-color-info flex items-start gap-3">
              <Layers size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-brand-navy">Language Multi-Overlay</p>
                <p className="text-[10px] text-text-muted mt-0.5">
                  Enabled: {module.languagesEnabled.map(l => l.toUpperCase()).join(", ")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Warnings Box */}
        {warnings.length > 0 && !hasErrors && (
          <div className="bg-color-warning-bg border border-color-warning/20 p-4 rounded-radius-sm space-y-3">
            <div className="flex items-center gap-2 text-brand-gold">
              <AlertTriangle size={18} />
              <h4 className="text-xs font-bold text-brand-navy">Readiness Warnings ({warnings.length})</h4>
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-text-secondary font-medium">
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
            <div className="pt-2 flex items-center gap-2">
              <input
                type="checkbox"
                id="warningAck"
                checked={hasAcknowledgedWarnings}
                onChange={(e) => setHasAcknowledgedWarnings(e.target.checked)}
                className="w-4 h-4 rounded border-color-border-default text-brand-teal focus:ring-brand-teal cursor-pointer"
              />
              <label htmlFor="warningAck" className="text-[11px] font-bold text-brand-navy cursor-pointer select-none">
                I acknowledge these warnings and wish to compile anyway
              </label>
            </div>
          </div>
        )}

        {/* Errors Box */}
        {hasErrors && (
          <div className="bg-color-danger-bg border border-color-danger/20 p-4 rounded-radius-sm space-y-2 text-color-danger flex items-start gap-3">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-brand-navy">Blocked by Compilation Errors</h4>
              <p className="text-[11px] text-text-secondary mt-1">
                Please correct the module draft details (verify slides are added, pass mark is valid, and quizzes exist) in the editor workspace before attempting publication.
              </p>
            </div>
          </div>
        )}

        {/* Password Verification & Submit Form */}
        {!hasErrors && (warnings.length === 0 || hasAcknowledgedWarnings) && (
          <form onSubmit={handlePublishSubmit} className="space-y-4 pt-4 border-t border-color-border-subtle">
            <div className="bg-bg-surface p-4 rounded-radius-sm border border-color-border-subtle space-y-3">
              <div className="flex items-center gap-2 text-brand-navy">
                <Key size={15} />
                <h4 className="text-xs font-bold uppercase tracking-wider">Confirm Publisher Credentials</h4>
              </div>
              <p className="text-[11px] text-text-muted">
                To commit this module version draft to the immutable registry, re-verify your account credentials.
              </p>
              
              <div className="max-w-xs space-y-1.5">
                <input
                  type="password"
                  placeholder="Enter credential password (e.g. admin123)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full h-10 px-3 bg-color-bg-input border ${
                    passwordError ? "border-color-danger" : "border-color-border-default"
                  } rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal`}
                />
                {passwordError && (
                  <span className="text-[10px] text-color-danger block">{passwordError}</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onRedirectToRepository}
                className="px-4 py-2 text-sm font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy font-bold shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default flex items-center gap-1.5"
              >
                Compile & Publish Module <FileCheck size={15} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
