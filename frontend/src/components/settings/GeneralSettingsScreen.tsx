"use client";
import React, { useState } from "react";
import { Globe, Building, Image as ImageIcon } from "lucide-react";
import { TenantSettings } from "../../data/settings";

interface GeneralSettingsScreenProps {
  settings: TenantSettings;
  onSave: (settings: TenantSettings) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function GeneralSettingsScreen({
  settings,
  onSave,
  showToast
}: GeneralSettingsScreenProps) {
  const [tenantName, setTenantName] = useState(settings.tenantName);
  const [industry, setIndustry] = useState(settings.industry);
  const [primaryLocale, setPrimaryLocale] = useState(settings.primaryLocale);
  const [logoUrl, setLogoUrl] = useState(settings.brandingLogoUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      tenantName,
      industry,
      primaryLocale,
      brandingLogoUrl: logoUrl
    });
    showToast("success", "General settings updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
          Workspace Information
        </h3>

        {/* Tenant Name */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Building size={14} className="text-brand-teal" /> Tenant Name
          </label>
          <input
            type="text"
            required
            value={tenantName}
            onChange={(e) => setTenantName(e.target.value)}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Industry classification */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Globe size={14} className="text-brand-teal" /> Industry Classification
          </label>
          <input
            type="text"
            required
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Locale selection */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Globe size={14} className="text-brand-teal" /> Primary Language & Locale
          </label>
          <select
            value={primaryLocale}
            onChange={(e) => setPrimaryLocale(e.target.value)}
            className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
          >
            <option value="en-US">English (United States)</option>
            <option value="en-GB">English (United Kingdom)</option>
            <option value="ar-AE">Arabic (United Arab Emirates)</option>
            <option value="fr-FR">French (France)</option>
          </select>
        </div>

        {/* Branding Logo */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <ImageIcon size={14} className="text-brand-teal" /> Branding Logo Path
          </label>
          <input
            type="text"
            required
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
        >
          Save Workspace Changes
        </button>
      </div>

    </form>
  );
}
