"use client";
import React, { useState } from "react";
import { Languages, SunMoon, Clock, Mail, Phone } from "lucide-react";
import { UserProfile } from "../../data/profile";

interface ProfilePreferencesScreenProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function ProfilePreferencesScreen({
  profile,
  onSave,
  showToast
}: ProfilePreferencesScreenProps) {
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [language, setLanguage] = useState(profile.language);
  const [theme, setTheme] = useState(profile.theme);
  const [timezone, setTimezone] = useState(profile.timezone);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...profile,
      email,
      phone,
      language,
      theme,
      timezone
    });
    showToast("success", "Personal preferences saved successfully.");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
        
        <h3 className="font-display font-semibold text-sm text-brand-navy border-b border-color-border-subtle pb-3">
          Preferences & Settings
        </h3>

        {/* Contact info update */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
              <Mail size={14} className="text-brand-teal" /> Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
              <Phone size={14} className="text-brand-teal" /> Phone Number
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Languages size={14} className="text-brand-teal" /> Interface Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
          >
            <option value="English (US)">English (United States)</option>
            <option value="English (UK)">English (United Kingdom)</option>
            <option value="Arabic">العربية (Arabic)</option>
            <option value="French">Français (French)</option>
          </select>
        </div>

        {/* Timezone */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <Clock size={14} className="text-brand-teal" /> Primary Timezone
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
          >
            <option value="UTC - 05:00 (EST)">UTC - 05:00 (EST - Eastern Standard Time)</option>
            <option value="UTC + 00:00 (GMT)">UTC + 00:00 (GMT - Greenwich Mean Time)</option>
            <option value="UTC + 04:00 (GST)">UTC + 04:00 (GST - Gulf Standard Time)</option>
          </select>
        </div>

        {/* Theme select */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
            <SunMoon size={14} className="text-brand-teal" /> UI Visual Theme
          </label>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as UserProfile["theme"])}
            className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
          >
            <option value="Light">Light Theme</option>
            <option value="Dark">Dark Theme (Beta)</option>
            <option value="System">Use System Settings</option>
          </select>
        </div>

      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2.5 bg-brand-gold text-brand-navy rounded-radius-md text-sm font-bold shadow-sm hover:shadow-gold-glow transition-default"
        >
          Save Preferences
        </button>
      </div>

    </form>
  );
}
