"use client";
import React, { useState } from "react";
import { Globe, ArrowRight, Star } from "lucide-react";
import { NavItem } from "../../types/navigation";

interface LearnerGatewayScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
  authPageItem?: NavItem;
}

export default function LearnerGatewayScreen({
  showToast,
  onPageChange,
  authPageItem
}: LearnerGatewayScreenProps) {
  const [selectedLocale, setSelectedLocale] = useState("en-US");
  const [isRtl, setIsRtl] = useState(false);

  const locales = [
    { code: "en-US", name: "English (United States)", dir: "ltr" },
    { code: "es-ES", name: "Spanish (Spain)", dir: "ltr" },
    { code: "ar-SA", name: "Arabic (Saudi Arabia)", dir: "rtl" }
  ];

  const handleLocaleChange = (code: string) => {
    setSelectedLocale(code);
    const localeObj = locales.find((l) => l.code === code);
    if (localeObj) {
      setIsRtl(localeObj.dir === "rtl");
      showToast("info", `Selected language pack: ${localeObj.name}`);
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("success", "Language gateway configuration applied.");
    if (authPageItem) {
      onPageChange(authPageItem);
    } else {
      // Fallback redirect using window hash if page item is not passed
      window.location.hash = "workspace=learner_app&page=ln_auth";
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 pt-4">
      
      {/* Welcome Card */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md text-center space-y-4">
        <div className="inline-flex p-3 bg-brand-teal/10 rounded-radius-full text-brand-teal">
          <Globe size={32} />
        </div>
        <div className="space-y-1">
          <h2 className="font-display font-bold text-lg text-brand-navy">Welcome to EuclidPro</h2>
          <p className="text-xs text-text-secondary">
            Authorized Personnel Portal & Learning Environment
          </p>
        </div>
        <div className="text-xs bg-bg-surface p-3 border border-color-border-subtle rounded-radius-sm text-text-muted leading-relaxed">
          Please select your preferred local interface language to configure your session profile.
        </div>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleContinue} className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-5">
        <div className="space-y-4">
          <div>
            <label htmlFor="locale-select" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
              Select Interface Language
            </label>
            <select
              id="locale-select"
              value={selectedLocale}
              onChange={(e) => handleLocaleChange(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            >
              {locales.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* RTL Preview Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-brand-navy uppercase">Layout Direction Preview</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRtl}
                  onChange={(e) => {
                    setIsRtl(e.target.checked);
                    showToast("info", `Preview direction: ${e.target.checked ? "Right-to-Left (RTL)" : "Left-to-Right (LTR)"}`);
                  }}
                  className="rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
                />
                <span className="text-[10px] font-semibold text-text-secondary">Force RTL Direction</span>
              </label>
            </div>

            {/* Simulated Banner Container */}
            <div
              className="p-4 bg-bg-surface border border-color-border-subtle rounded-radius-sm text-xs text-brand-navy"
              dir={isRtl ? "rtl" : "ltr"}
            >
              <div className="flex items-center gap-2">
                <Star size={14} className="text-brand-gold shrink-0" />
                <span className="font-semibold">
                  {isRtl ? "معاينة واجهة المستخدم باللغة العربية" : "Sample System Welcome Text"}
                </span>
              </div>
              <p className="text-[10px] text-text-muted mt-1 leading-normal">
                {isRtl
                  ? "سيتم عرض كافة عناصر القوائم والمحتوى في هذا الاتجاه لضمان سهولة القراءة."
                  : "All system parameters, competency details, and learning records will align to this side."}
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
        >
          Proceed to Login
          <ArrowRight size={14} />
        </button>
      </form>
    </div>
  );
}
