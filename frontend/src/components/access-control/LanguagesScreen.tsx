"use client";
import React, { useState } from "react";
import { Globe, ToggleLeft, ToggleRight, Edit, Star } from "lucide-react";
import { LanguagePackRecord, initialLanguages } from "../../data/accessControl";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import AdminDrawer from "../admin/AdminDrawer";

interface LanguagesScreenProps {
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function LanguagesScreen({ showToast }: LanguagesScreenProps) {
  const [languages, setLanguages] = useState<LanguagePackRecord[]>(initialLanguages);
  const [editingLang, setEditingLang] = useState<LanguagePackRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formLocale, setFormLocale] = useState("");
  const [formTranslationStatus, setFormTranslationStatus] = useState(100);
  const [formIsRtl, setFormIsRtl] = useState(false);
  const [formReviewState, setFormReviewState] = useState<LanguagePackRecord["reviewState"]>("Verified");
  const [formIsDefault, setFormIsDefault] = useState(false);

  const handleToggleEnable = (id: string) => {
    const lang = languages.find((l) => l.id === id);
    if (!lang) return;

    if (lang.isDefault && lang.isEnabled) {
      showToast("error", "The default locale cannot be disabled.");
      return;
    }

    setLanguages((prev) =>
      prev.map((l) => {
        if (l.id === id) {
          const nextVal = !l.isEnabled;
          showToast("info", `${l.name} pack has been ${nextVal ? "enabled" : "disabled"}.`);
          return { ...l, isEnabled: nextVal };
        }
        return l;
      })
    );
  };

  const handleOpenEdit = (lang: LanguagePackRecord) => {
    setEditingLang(lang);
    setFormName(lang.name);
    setFormLocale(lang.locale);
    setFormTranslationStatus(lang.translationStatus);
    setFormIsRtl(lang.isRtl);
    setFormReviewState(lang.reviewState);
    setFormIsDefault(lang.isDefault);
    setIsDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLang) return;

    setLanguages((prev) => {
      let updated = prev.map((l) => {
        if (l.id === editingLang.id) {
          return {
            ...l,
            name: formName,
            locale: formLocale,
            translationStatus: Number(formTranslationStatus),
            isRtl: formIsRtl,
            reviewState: formReviewState,
            isDefault: formIsDefault,
            // If it is set as default, it must be enabled
            isEnabled: formIsDefault ? true : l.isEnabled
          };
        }
        return l;
      });

      // If this one is default, unset all others
      if (formIsDefault) {
        updated = updated.map((l) =>
          l.id !== editingLang.id ? { ...l, isDefault: false } : l
        );
      }

      return updated;
    });

    showToast("success", `Language pack configurations saved for ${formName}.`);
    setIsDrawerOpen(false);
  };

  const getReviewStateBadge = (state: LanguagePackRecord["reviewState"]) => {
    switch (state) {
      case "Verified":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-success-bg text-color-success border border-color-success/15">
            Verified
          </span>
        );
      case "In Progress":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-info-bg text-brand-navy border border-brand-navy/15">
            In Progress
          </span>
        );
      case "Needs Review":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-radius-full text-[10px] font-bold bg-color-error-bg text-color-danger border border-color-danger/15">
            Needs Review
          </span>
        );
    }
  };

  const headers: TableHeader[] = [
    { key: "name", label: "Language Pack" },
    { key: "locale", label: "Locale Code" },
    { key: "translation", label: "Translation Progress" },
    { key: "properties", label: "Text Direction" },
    { key: "review", label: "Review State" },
    { key: "default", label: "Default Status" },
    { key: "actions", label: "Actions" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Intro section */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 flex items-center gap-1.5">
              <Globe className="text-brand-teal" size={18} />
              Localization & Language Settings
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Manage localization packs, review completion indexes, configure right-to-left layout matrices, and establish default user interface locales.
            </p>
          </div>
        </div>
      </div>

      {/* Languages Table */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">Configured Locales</h4>
        <AdminTable
          headers={headers}
          data={languages}
          renderRow={(lang) => (
            <tr key={lang.id} className="hover:bg-bg-subtle/40 transition-default">
              <td className="p-4 font-semibold text-brand-navy text-xs md:text-sm">
                <div>
                  <span className="block font-bold">{lang.name}</span>
                  {!lang.isEnabled && (
                    <span className="text-[9px] font-bold text-text-muted mt-0.5 uppercase tracking-wider">
                      Disabled
                    </span>
                  )}
                </div>
              </td>
              <td className="p-4 text-xs font-mono font-bold text-brand-navy">{lang.locale}</td>
              <td className="p-4 text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-color-border-subtle h-2.5 rounded-radius-full overflow-hidden">
                    <div
                      className="bg-brand-teal h-2.5 rounded-radius-full"
                      style={{ width: `${lang.translationStatus}%` }}
                    />
                  </div>
                  <span className="font-mono font-bold text-brand-navy text-[10px]">
                    {lang.translationStatus}%
                  </span>
                </div>
              </td>
              <td className="p-4 text-xs">
                {lang.isRtl ? (
                  <span className="px-1.5 py-0.5 rounded bg-bg-subtle border border-color-border-subtle text-[10px] font-semibold text-brand-navy">
                    RTL (Right-to-Left)
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded bg-bg-subtle border border-color-border-subtle text-[10px] font-semibold text-brand-navy">
                    LTR (Left-to-Right)
                  </span>
                )}
              </td>
              <td className="p-4">
                {getReviewStateBadge(lang.reviewState)}
              </td>
              <td className="p-4">
                {lang.isDefault ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-gold">
                    <Star size={10} className="fill-brand-gold" /> System Default
                  </span>
                ) : (
                  <span className="text-[10px] text-text-muted">Standard Pack</span>
                )}
              </td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(lang)}
                    className="p-1 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-text-secondary hover:text-brand-navy transition-default"
                    title="Edit Configurations"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleEnable(lang.id)}
                    className="p-1 rounded bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-text-secondary hover:text-brand-navy transition-default"
                    title={lang.isEnabled ? "Disable Pack" : "Enable Pack"}
                  >
                    {lang.isEnabled ? (
                      <ToggleRight size={20} className="text-brand-teal" />
                    ) : (
                      <ToggleLeft size={20} />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Edit Form Drawer */}
      <AdminDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Edit Locale Configuration"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="lang-name" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Display Language Name
              </label>
              <input
                id="lang-name"
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>

            <div>
              <label htmlFor="lang-locale" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Locale Code
              </label>
              <input
                id="lang-locale"
                type="text"
                value={formLocale}
                onChange={(e) => setFormLocale(e.target.value)}
                required
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy font-mono focus:outline-none focus:ring-2 focus:ring-brand-teal"
              />
            </div>

            <div>
              <label htmlFor="lang-progress" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Translation Progress ({formTranslationStatus}%)
              </label>
              <input
                id="lang-progress"
                type="range"
                min="0"
                max="100"
                value={formTranslationStatus}
                onChange={(e) => setFormTranslationStatus(Number(e.target.value))}
                className="w-full cursor-pointer accent-brand-teal"
              />
            </div>

            <div>
              <label htmlFor="lang-review" className="text-[10px] font-bold text-brand-navy uppercase block mb-1">
                Review Status
              </label>
              <select
                id="lang-review"
                value={formReviewState}
                onChange={(e) => setFormReviewState(e.target.value as LanguagePackRecord["reviewState"])}
                className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
              >
                <option value="Verified">Verified</option>
                <option value="In Progress">In Progress</option>
                <option value="Needs Review">Needs Review</option>
              </select>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formIsRtl}
                  onChange={(e) => setFormIsRtl(e.target.checked)}
                  className="rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
                />
                <span className="text-xs font-bold text-brand-navy">Right-to-Left Layout Support (RTL)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formIsDefault}
                  onChange={(e) => setFormIsDefault(e.target.checked)}
                  disabled={editingLang?.isDefault} // Can't unset default without setting another one
                  className="rounded border-color-border-default text-brand-teal focus:ring-brand-teal"
                />
                <span className="text-xs font-bold text-brand-navy">Make System Default Language</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-color-border-subtle flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-2 bg-bg-surface hover:bg-bg-subtle border border-color-border-subtle text-brand-navy text-xs font-bold rounded transition-default"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-gold text-brand-navy hover:shadow-gold-glow text-xs font-bold rounded shadow-sm transition-default"
            >
              Save Configurations
            </button>
          </div>
        </form>
      </AdminDrawer>

    </div>
  );
}
