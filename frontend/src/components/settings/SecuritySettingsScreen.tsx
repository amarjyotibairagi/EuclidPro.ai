"use client";
import React, { useState } from "react";
import { Shield, Key, Clock, ShieldCheck } from "lucide-react";
import { SecuritySettings } from "../../data/settings";

interface SecuritySettingsScreenProps {
  settings: SecuritySettings;
  onSave: (settings: SecuritySettings) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function SecuritySettingsScreen({
  settings,
  onSave,
  showToast
}: SecuritySettingsScreenProps) {
  const [mfaRequired, setMfaRequired] = useState(settings.mfaRequired);
  const [sessionTimeout, setSessionTimeout] = useState(settings.sessionTimeoutMinutes);
  const [passwordMinLength, setPasswordMinLength] = useState(settings.passwordMinLength);
  const [accessReviewCadence, setAccessReviewCadence] = useState(settings.accessReviewCadenceMonths);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      mfaRequired,
      sessionTimeoutMinutes: Number(sessionTimeout),
      passwordMinLength: Number(passwordMinLength),
      accessReviewCadenceMonths: Number(accessReviewCadence)
    });
    showToast("success", "Security policies updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
          Access & Security Policies
        </h3>

        {/* MFA Requirements */}
        <label className="flex items-start gap-3 p-3.5 border border-color-border-subtle rounded-radius-md bg-bg-surface cursor-pointer hover:bg-bg-subtle transition-default">
          <input
            type="checkbox"
            checked={mfaRequired}
            onChange={() => setMfaRequired(!mfaRequired)}
            className="mt-0.5 h-4 w-4 rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
          />
          <div className="text-xs">
            <span className="font-bold text-brand-navy block flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-brand-teal" /> Enforce Multi-Factor Authentication (MFA)
            </span>
            <span className="text-text-muted mt-0.5 block leading-normal">
              Forces all tenant users (Administrators, Assessors, and Learners) to verify credentials via MFA on new session authentication.
            </span>
          </div>
        </label>

        {/* Session Timeout */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Clock size={14} className="text-brand-teal" /> Inactive Session Timeout (Minutes)
          </label>
          <input
            type="number"
            required
            min={5}
            max={480}
            value={sessionTimeout}
            onChange={(e) => setSessionTimeout(Number(e.target.value))}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Password Policy */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Key size={14} className="text-brand-teal" /> Minimum Password Length
          </label>
          <input
            type="number"
            required
            min={8}
            max={32}
            value={passwordMinLength}
            onChange={(e) => setPasswordMinLength(Number(e.target.value))}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Access Review Cadence */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Shield size={14} className="text-brand-teal" /> User Access Review Cadence (Months)
          </label>
          <input
            type="number"
            required
            min={1}
            max={24}
            value={accessReviewCadence}
            onChange={(e) => setAccessReviewCadence(Number(e.target.value))}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
        >
          Save Security Policies
        </button>
      </div>

    </form>
  );
}
