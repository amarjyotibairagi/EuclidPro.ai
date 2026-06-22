"use client";

import React, { useState } from "react";
import { X, CheckCircle, Info, Database, Layers } from "lucide-react";

interface SignupPanelProps {
  onClose: () => void;
}

export default function SignupPanel({ onClose }: SignupPanelProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [companySize, setCompanySize] = useState("1-10");
  const [selectedModules, setSelectedModules] = useState<string[]>(["Training & Compliance"]);
  const [success, setSuccess] = useState(false);

  const modules = [
    "Training & Compliance",
    "Work Management",
    "CRM & Relationships",
    "Knowledge & Documents",
    "Helpdesk & Service",
    "Analytics & BI",
    "AI Fabrication Credits",
    "Identity & Access",
  ];

  const handleToggleModule = (mod: string) => {
    if (selectedModules.includes(mod)) {
      setSelectedModules(selectedModules.filter((m) => m !== mod));
    } else {
      setSelectedModules([...selectedModules, mod]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="relative w-full max-w-lg bg-[#0c1d30]/90 border border-brand-teal/30 rounded-radius-lg shadow-lg overflow-hidden backdrop-blur-md text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-teal/20 bg-brand-navy/60">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-brand-gold" />
            <h3 className="font-display font-semibold text-lg text-brand-gold">Request Module Entitlement</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="text-text-muted hover:text-white transition-default"
          >
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-success-bg/10 border border-color-success flex items-center justify-center text-color-success">
              <CheckCircle size={36} />
            </div>
            <div className="space-y-2">
              <h4 className="font-display font-bold text-xl text-white">Preview Access Scheduled</h4>
              <p className="text-sm text-brand-teal/80 leading-relaxed">
                Thank you for your interest. Request captured for development preview. Our solutions engineering team will review your feature entitlement configuration.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-brand-gold hover:bg-brand-gold/90 text-brand-navy font-semibold text-sm rounded-radius-md transition-default shadow-gold-glow cursor-pointer"
            >
              Back to Landing Page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            <div className="flex gap-2 p-3 bg-brand-teal/10 border border-brand-teal/20 rounded-radius-md text-xs text-brand-teal">
              <Info size={16} className="shrink-0 mt-0.5" />
              <span>Configure your organization&apos;s feature entitlement mapping to deploy a private modular tenant sandbox.</span>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Full Name
              </label>
              <input 
                type="text" 
                required
                placeholder="e.g. Training Lead 001"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-brand-navy/40 border border-brand-teal/30 rounded-radius-md focus:border-brand-gold focus:outline-none text-white placeholder-brand-teal/40"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Work Email
              </label>
              <input 
                type="email" 
                required
                placeholder="training.lead.001@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-brand-navy/40 border border-brand-teal/30 rounded-radius-md focus:border-brand-gold focus:outline-none text-white placeholder-brand-teal/40"
              />
            </div>

            {/* Organization */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Organization Name
              </label>
              <input 
                type="text" 
                required
                placeholder="Global Operations Corp"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-brand-navy/40 border border-brand-teal/30 rounded-radius-md focus:border-brand-gold focus:outline-none text-white placeholder-brand-teal/40"
              />
            </div>

            {/* Company Size */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Company Size
              </label>
              <select
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-[#0c1d30] border border-brand-teal/30 rounded-radius-md focus:border-brand-gold focus:outline-none text-white"
              >
                <option value="1-10">1 - 10 employees</option>
                <option value="11-50">11 - 50 employees</option>
                <option value="51-200">51 - 200 employees</option>
                <option value="201-1000">201 - 1000 employees</option>
                <option value="1000+">1000+ employees</option>
              </select>
            </div>

            {/* Modules Checkbox Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-teal">
                Entitled Modules
              </label>
              <div className="grid grid-cols-2 gap-2">
                {modules.map((mod) => (
                  <button
                    type="button"
                    key={mod}
                    onClick={() => handleToggleModule(mod)}
                    className={`flex items-center gap-2 p-2.5 rounded-radius-sm border text-xs text-left transition-default cursor-pointer ${
                      selectedModules.includes(mod)
                        ? "border-brand-gold bg-brand-gold/10 text-white"
                        : "border-brand-teal/20 bg-brand-navy/40 hover:border-brand-teal/40 text-brand-teal/80 hover:text-white"
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-radius-sm border flex items-center justify-center ${
                      selectedModules.includes(mod)
                        ? "border-brand-gold bg-brand-gold text-brand-navy"
                        : "border-brand-teal/40"
                    }`}>
                      {selectedModules.includes(mod) && <span className="text-[10px] font-bold">✓</span>}
                    </div>
                    <span>{mod}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-2.5 mt-2 bg-brand-gold hover:bg-brand-gold/90 text-brand-navy font-semibold text-sm rounded-radius-md transition-default focus:outline-none shadow-gold-glow flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Database size={16} />
              Provision Sandbox Environment
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
