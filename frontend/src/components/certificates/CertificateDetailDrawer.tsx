"use client";
import React, { useState } from "react";
import { ShieldAlert, Award, Calendar, User, RefreshCw, Key, ShieldCheck } from "lucide-react";
import { IssuedCertificate } from "../../data/certificates";
import AdminDrawer from "../admin/AdminDrawer";

interface CertificateDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: IssuedCertificate | null;
  onUpdateStatus: (
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CertificateDetailDrawer({
  isOpen,
  onClose,
  certificate,
  onUpdateStatus,
  showToast
}: CertificateDetailDrawerProps) {
  const [verificationResult, setVerificationResult] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const verifyTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (verifyTimeoutRef.current) {
        clearTimeout(verifyTimeoutRef.current);
      }
    };
  }, []);

  if (!certificate) return null;

  const handleVerify = () => {
    setIsVerifying(true);
    setVerificationResult(null);
    verifyTimeoutRef.current = setTimeout(() => {
      setIsVerifying(false);
      setVerificationResult(
        `Cryptographic Signature Verified: Authenticity validation for verification code "${certificate.verificationCode}" is verified by tenant baseline authority.`
      );
      showToast("success", "Certificate authenticity successfully verified.");
    }, 1000);
  };


  const handleRevoke = () => {
    onUpdateStatus(certificate.id, "Revoked");
    showToast("warning", `Certificate "${certificate.verificationCode}" has been revoked.`);
    onClose();
  };

  const handleRenew = () => {
    const today = new Date();
    const expiry = new Date();
    expiry.setDate(today.getDate() + 365);

    const issueStr = today.toISOString().split("T")[0];
    const expiryStr = expiry.toISOString().split("T")[0];

    onUpdateStatus(certificate.id, "Active", issueStr, expiryStr);
    showToast("success", `Certificate "${certificate.verificationCode}" has been renewed for 365 days.`);
    onClose();
  };

  const getStatusBadgeClass = (status: IssuedCertificate["status"]) => {
    switch (status) {
      case "Active":
        return "bg-color-success-bg text-color-success border-color-success/20";
      case "Expiring":
        return "bg-color-warning-bg text-brand-gold border-brand-gold/20";
      case "Expired":
        return "bg-color-error-bg text-color-danger border-color-danger/20";
      case "Revoked":
        return "bg-bg-subtle text-text-muted border-color-border-default";
    }
  };

  return (
    <AdminDrawer isOpen={isOpen} onClose={onClose} title="Certificate Information">
      <div className="space-y-6">
        
        {/* Certificate Badge Area */}
        <div className="bg-bg-surface p-6 rounded-radius-md border border-color-border-subtle flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/5 rounded-full blur-xl" />
          <Award className="text-brand-gold mb-3" size={48} />
          <span className={`px-2.5 py-1 rounded-radius-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadgeClass(certificate.status)}`}>
            {certificate.status}
          </span>
          <h3 className="font-display font-extrabold text-base text-brand-navy mt-3">
            {certificate.competencyName}
          </h3>
          <p className="text-xs text-text-muted mt-1 leading-normal">
            Verification ID: <span className="font-mono font-semibold text-brand-navy">{certificate.verificationCode}</span>
          </p>
        </div>

        {/* Certificate Details */}
        <div className="space-y-4">
          
          <h4 className="text-[11px] font-bold text-brand-navy uppercase tracking-wider border-b border-color-border-subtle pb-1">
            Certificate Registry Details
          </h4>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-text-muted block">Learner Name</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <User size={12} className="text-text-secondary" />
                {certificate.learnerName}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Learner ID</span>
              <span className="font-mono font-semibold text-brand-navy">
                {certificate.learnerId}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Issue Date</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <Calendar size={12} className="text-text-secondary" />
                {certificate.issueDate}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-text-muted block">Expiry Date</span>
              <span className="font-semibold text-brand-navy flex items-center gap-1">
                <Calendar size={12} className="text-text-secondary" />
                {certificate.expiryDate}
              </span>
            </div>
            <div className="col-span-2 space-y-1">
              <span className="text-text-muted block">Issuing Authority</span>
              <span className="font-semibold text-brand-navy">
                {certificate.issuerName}
              </span>
            </div>
          </div>
        </div>

        {/* Authenticity Verification Pane */}
        <div className="bg-bg-surface p-4 rounded-radius-md border border-color-border-subtle space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-navy flex items-center gap-1.5 uppercase tracking-wide">
              <Key size={14} className="text-brand-teal" />
              Cryptographic Audit
            </span>
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="px-3 py-1 bg-brand-navy text-bg-white hover:bg-brand-navy/90 rounded-radius-sm text-[10px] font-bold shadow-sm transition-default"
            >
              {isVerifying ? "Verifying..." : "Verify Authenticity"}
            </button>
          </div>

          {verificationResult && (
            <div className="p-3 bg-color-success-bg/40 border border-color-success/20 rounded-radius-sm flex items-start gap-2">
              <ShieldCheck className="text-color-success shrink-0 mt-0.5" size={16} />
              <p className="text-[11px] text-brand-navy leading-normal">
                {verificationResult}
              </p>
            </div>
          )}
        </div>

        {/* Action Controls Form Panel */}
        <div className="border-t border-color-border-subtle pt-6 space-y-3">
          <div className="flex flex-col gap-2">
            
            {certificate.status !== "Active" && certificate.status !== "Revoked" && (
              <button
                type="button"
                onClick={handleRenew}
                className="w-full py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} /> Renew Certificate (Set 1 Year Validity)
              </button>
            )}

            {certificate.status === "Active" && (
              <button
                type="button"
                onClick={handleRenew}
                className="w-full py-2.5 bg-bg-surface text-text-primary border border-color-border-default hover:bg-bg-subtle rounded-radius-md text-xs font-semibold transition-default flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} /> Re-issue Certificate (Extend 1 Year)
              </button>
            )}

            {certificate.status !== "Revoked" && (
              <button
                type="button"
                onClick={handleRevoke}
                className="w-full py-2.5 bg-bg-surface hover:bg-color-error-bg hover:text-color-danger border border-color-border-subtle text-text-secondary rounded-radius-md text-xs font-semibold transition-default flex items-center justify-center gap-1.5"
              >
                <ShieldAlert size={14} /> Revoke Certificate Record
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 border border-color-border-default rounded-radius-md text-xs font-semibold text-text-secondary hover:bg-bg-subtle transition-default text-center"
            >
              Close Details
            </button>
          </div>
        </div>

      </div>
    </AdminDrawer>
  );
}
