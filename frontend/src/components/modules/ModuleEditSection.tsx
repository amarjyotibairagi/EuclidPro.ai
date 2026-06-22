"use client";

import React from "react";
import { Layers, FileEdit } from "lucide-react";
import { TrainingModule } from "../../data/modules";
import ModuleEditor from "./ModuleEditor";

interface ModuleEditSectionProps {
  modules: TrainingModule[];
  activeModuleId: string | null;
  onSelectModule: (id: string | null) => void;
  onUpdateModule: (updated: TrainingModule) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onRedirectToPlayer: () => void;
  canEdit: boolean;
}

export default function ModuleEditSection({
  modules,
  activeModuleId,
  onSelectModule,
  onUpdateModule,
  showToast,
  onRedirectToPlayer,
  canEdit
}: ModuleEditSectionProps) {
  const currentModule = modules.find((m) => m.id === activeModuleId) || null;

  if (!canEdit) {
    return (
      <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4">
        <Layers size={48} className="mx-auto text-text-muted" />
        <h3 className="font-display font-semibold text-lg text-brand-navy">Access Restricted</h3>
        <p className="text-xs text-text-muted">
          You do not have administrative permissions to edit courses.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Selector Bar */}
      <div className="card-hover bg-bg-white border border-color-border-subtle p-4 rounded-radius-md shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <FileEdit className="text-brand-teal" size={18} />
          <div>
            <h3 className="font-display font-bold text-sm text-brand-navy">Select Course to Edit</h3>
            <p className="text-[10px] text-text-muted">Draft and published courses are available</p>
          </div>
        </div>

        <div className="w-full sm:w-64">
          <select
            value={activeModuleId || ""}
            onChange={(e) => onSelectModule(e.target.value || null)}
            className="w-full h-9 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
          >
            <option value="">-- Choose a Course --</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Editor Content Area */}
      {currentModule ? (
        <ModuleEditor
          module={currentModule}
          onUpdateModule={onUpdateModule}
          showToast={showToast}
          onRedirectToRepository={() => onSelectModule(null)}
          onRedirectToPreview={onRedirectToPlayer}
        />
      ) : (
        <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4">
          <Layers size={48} className="mx-auto text-text-muted" />
          <h3 className="font-display font-semibold text-lg text-brand-navy">No Course Selected</h3>
          <p className="text-xs text-text-muted">
            Please choose an existing course from the selector dropdown to manage its slides, quizzes, and localization.
          </p>
          {modules.length > 0 ? (
            <div className="flex justify-center gap-2">
              <select
                value=""
                onChange={(e) => onSelectModule(e.target.value || null)}
                className="h-9 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-xs text-brand-navy cursor-pointer"
              >
                <option value="">Select a course...</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-[10px] text-brand-gold font-bold">
              There are no courses available in the repository. Please switch to the creation tab to create one first.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
