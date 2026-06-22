"use client";
import React, { useState } from "react";
import { Mail, ShieldAlert, ArrowRight, Lock } from "lucide-react";
import { NavItem } from "../../types/navigation";

interface LearnerAuthScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  dashboardPageItem?: NavItem;
}

export default function LearnerAuthScreen({
  showToast,
  onPageChange,
  dashboardPageItem
}: LearnerAuthScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegisterMode && (!fullName || !employeeId))) {
      showToast("error", "Please fill in all required fields.");
      return;
    }

    if (isRegisterMode) {
      showToast("success", `Account registered successfully for ${fullName}.`);
      setIsRegisterMode(false);
    } else {
      showToast("success", `Authenticated successfully as ${email}. Welcome back.`);
      if (dashboardPageItem) {
        onPageChange(dashboardPageItem);
      } else {
        window.location.hash = "workspace=learner_app&page=ln_dashboard";
      }
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 pt-4">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <h2 className="font-display font-bold text-2xl text-brand-navy">
          {isRegisterMode ? "Create Portal Account" : "Access Portal Security"}
        </h2>
        <p className="text-xs text-text-secondary">
          {isRegisterMode
            ? "Register your corporate credentials to activate your learning portal profile."
            : "Sign in with your assigned organizational email and security key."}
        </p>
      </div>

      {/* Security Warning Card */}
      <div className="p-4 bg-color-warning-bg/40 border border-brand-gold/20 rounded-radius-md flex gap-3">
        <ShieldAlert className="text-brand-gold shrink-0 mt-0.5" size={16} />
        <div className="space-y-0.5">
          <span className="text-xs font-bold text-brand-navy block">Authorized Access Only</span>
          <p className="text-[10px] text-text-secondary leading-relaxed">
            This workspace utilizes active session tracking. Unauthorized access attempts are monitored and logged in the platform compliance audit trail.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-5">
        
        {isRegisterMode && (
          <div className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Jane Doe"
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>

            <div>
              <label htmlFor="reg-empid" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Employee Identification ID
              </label>
              <input
                id="reg-empid"
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
                placeholder="EMP-827-01"
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy font-mono focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-text-muted" size={16} />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="jane.doe@euclid.local"
                className="w-full h-10 pl-9 pr-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-pass" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
              Security Key / Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-text-muted" size={16} />
              <input
                id="auth-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••••••"
                className="w-full h-10 pl-9 pr-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
        >
          {isRegisterMode ? "Register Profile" : "Authenticate Identity"}
          <ArrowRight size={14} />
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setIsRegisterMode(!isRegisterMode)}
            className="text-[11px] font-bold text-brand-teal hover:underline transition-default"
          >
            {isRegisterMode
              ? "Already have an account? Sign In"
              : "Need to activate your portal profile? Register"}
          </button>
        </div>
      </form>
    </div>
  );
}
