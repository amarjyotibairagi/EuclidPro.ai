"use client";

import React, { useState } from "react";
import { Search, Check } from "lucide-react";
import { NavItem, Workspace } from "../../types/navigation";

interface PlaceholderViewProps {
  activeItem: NavItem;
  activeWorkspace: Workspace;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function PlaceholderView({
  activeItem,
  activeWorkspace,
  showToast
}: PlaceholderViewProps) {
  const [inputValue, setInputValue] = useState("");

  const getCustomPlaceholderInfo = () => {
    switch (activeItem.id) {
      case "ad_editor_studio":
        return {
          title: "EuclidPro Studio",
          description: "This section is under development. Coming soon! Here, Tenant Administrators will access the future AI-assisted creation workspace to automatically generate, translate, and narrate courses."
        };
      case "ad_analytics":
        return {
          title: "Analytics",
          description: "This section is under development. Coming soon! Here, Tenant Administrators will monitor workforce progress, track certification rule compliance, and review detailed learner analytics."
        };
      case "ad_support":
        return {
          title: "Support",
          description: "This section is under development. Coming soon! Here, Tenant Administrators will be able to create support tickets, track issues, and view historical platform assistance logs."
        };
      case "ad_set_course_languages":
        return {
          title: "Course Languages",
          description: "This section is under development. Coming soon! Here, Tenant Administrators will configure the list of languages allowed for AI course generation, translation, narration, and publishing."
        };
      case "ad_set_preferences":
        return {
          title: "Tenant Preferences",
          description: "This section is under development. Coming soon! Here, Tenant Administrators will manage tenant-level configurations, localization options, system defaults, and global workflow controls."
        };
      case "mg_editor_studio":
        return {
          title: "EuclidPro Studio",
          description: "AI-assisted workspace for creating and preparing training content. Configuration access is restricted."
        };
      case "mg_team_management":
        return {
          title: "Team Management",
          description: "View assigned teams, members, projects, and training status."
        };
      case "mg_analytics":
        return {
          title: "Analytics",
          description: "Team training and competency analytics will appear here when connected."
        };
      case "mg_notifications":
        return {
          title: "Notifications",
          description: "Team-related notifications will appear here."
        };
      case "mg_support":
        return {
          title: "Support",
          description: "Support ticket creation and tracking will be available here."
        };
      default:
        return {
          title: activeItem.label || "LMS Workspace Placeholder Interface",
          description: `This page forms part of the EuclidPro Navigation Tree for the ${activeWorkspace.label}. Here, administrators, authors, and reviewers will interact with specialized controls to build training workflows.`
        };
    }
  };

  const info = getCustomPlaceholderInfo();

  return (
    <div className="grid gap-6">
      {/* Meta details card */}
      <div className="card-hover bg-bg-white rounded-radius-md border border-color-border-subtle p-6 shadow-md">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="px-2.5 py-1 text-xs font-bold rounded-radius-sm bg-brand-navy text-bg-base">
            Screen: {activeItem.screens?.join(", ") || "Dynamic Layout"}
          </span>
          <span className="px-2.5 py-1 text-xs font-bold rounded-radius-sm bg-brand-teal text-bg-base">
            Module: {activeItem.module || "LMS Core"}
          </span>
          <span className="px-2.5 py-1 text-xs font-bold rounded-radius-sm bg-bg-surface border border-color-border-default text-text-secondary capitalize">
            Scope: {activeWorkspace.scope.replace("_", " ")}
          </span>
          {activeItem.status && (
            <span className="px-2.5 py-1 text-xs font-bold rounded-radius-sm bg-color-warning-bg text-brand-gold">
              Status: {activeItem.status.replace("_", " ")}
            </span>
          )}
        </div>

        <h3 className="font-display font-semibold text-lg text-brand-navy mb-2">
          {info.title}
        </h3>
        <p className="text-sm text-text-muted leading-relaxed max-w-2xl mb-6">
          {info.description}
        </p>

        <div className="border-t border-color-border-subtle pt-6">
          <h4 className="font-display font-semibold text-sm text-brand-navy mb-4">
            EuclidPro UI Action Simulator
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Button Styling Showcase */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                1. Buttons Variants (WCAG AA Compliant)
              </p>

              <div className="flex flex-wrap gap-3 items-center">
                {/* Primary (gold with navy text) */}
                <button
                  onClick={() => showToast("success", "Primary Action triggered")}
                  className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default"
                >
                  Primary Gold (Navy Text)
                </button>

                {/* Secondary (Teal outline, text color secondary) */}
                <button
                  onClick={() => showToast("info", "Secondary Action triggered")}
                  className="px-4 py-2 text-sm font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default"
                >
                  Secondary Teal
                </button>

                {/* Ghost Button */}
                <button
                  onClick={() => showToast("info", "Ghost button action")}
                  className="px-4 py-2 text-sm font-semibold rounded-radius-md text-text-secondary hover:bg-bg-subtle transition-default"
                >
                  Ghost Button
                </button>

                {/* Danger Button */}
                <button
                  onClick={() => showToast("error", "Destructive Action triggered")}
                  className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-color-danger text-text-inverse hover:bg-color-danger-hover transition-default"
                >
                  Danger Red
                </button>
              </div>
            </div>

            {/* Inputs Focus Ring Showcase */}
            <div className="space-y-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                2. Input Fields (Gold Glow Focus Ring)
              </p>
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1.5">
                  Sample Input Box
                </label>
                <div className="relative max-w-sm">
                  <input
                    type="text"
                    id="sample-input-focus-demo"
                    name="sample-input-focus-demo"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Click to see focus ring styling..."
                    className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal focus:ring-offset-2 focus:ring-offset-bg-base hover:border-text-muted transition-default"
                  />
                  <div className="absolute right-3 top-3 text-text-muted">
                    <Search size={16} />
                  </div>
                </div>
                <span className="text-[10px] text-text-muted mt-1.5 block">
                  Focus outlines use Brand Teal border and shadow accents.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Content Card */}
      <div className="card-hover bg-bg-white rounded-radius-md border border-color-border-subtle p-6 shadow-md">
        <h3 className="font-display font-semibold text-base text-brand-navy mb-4">
          Workspace Roles & Security Controls
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-bg-surface border-b border-color-border-subtle">
                <th className="p-3 font-semibold text-text-secondary">Config Role</th>
                <th className="p-3 font-semibold text-text-secondary">Access Scope</th>
                <th className="p-3 font-semibold text-text-secondary">Security Level</th>
                <th className="p-3 font-semibold text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-color-border-subtle">
              {activeWorkspace.roles.map((role, rIdx) => (
                <tr key={rIdx} className="hover:bg-bg-surface transition-default">
                  <td className="p-3 font-bold text-brand-navy">{role}</td>
                  <td className="p-3 text-text-muted">{activeWorkspace.scope.replace("_", " ")}</td>
                  <td className="p-3 text-text-muted">Grade {rIdx + 1} System Access</td>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-1 bg-color-success-bg text-color-success px-2 py-0.5 rounded-radius-full font-bold text-[10px]">
                      <Check size={10} /> Enabled
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
