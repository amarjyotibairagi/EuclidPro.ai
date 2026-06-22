"use client";

import React, { useState } from "react";
import { PlayCircle, PlusCircle, Edit3, ShieldAlert } from "lucide-react";
import { TrainingModule } from "../../data/modules";
import { AssignedTraining } from "../../data/learner";
import { getModulePageAccess } from "../../utils/modulePermissions";

import ModuleCreationSection from "./ModuleCreationSection";
import ModuleEditSection from "./ModuleEditSection";
import ModulePlayerSection from "./ModulePlayerSection";

interface ModuleManagementPageProps {
  currentRole: string | null;
  modules: TrainingModule[];
  activeModuleId: string | null;
  assignedTraining: AssignedTraining[];
  onAddModule: (newModule: TrainingModule) => void;
  onUpdateModule: (updated: TrainingModule) => void;
  onSelectModule: (id: string | null) => void;
  onUpdateTrainingProgress: (
    id: string,
    progressPercentage: number,
    status: AssignedTraining["status"]
  ) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  activeTab?: "player" | "create" | "edit";
  onTabChange?: (tab: "player" | "create" | "edit") => void;
}

export default function ModuleManagementPage({
  currentRole,
  modules,
  activeModuleId,
  assignedTraining,
  onAddModule,
  onUpdateModule,
  onSelectModule,
  onUpdateTrainingProgress,
  showToast,
  activeTab: propActiveTab,
  onTabChange: propOnTabChange
}: ModuleManagementPageProps) {
  // Compute permissions
  const { canCreate, canEdit, canPlay, isTrainee } = getModulePageAccess(currentRole);

  const [localActiveTab, setLocalActiveTab] = useState<"player" | "create" | "edit">("player");
  const activeTab = propActiveTab !== undefined ? propActiveTab : localActiveTab;
  const setActiveTab = propOnTabChange !== undefined ? propOnTabChange : setLocalActiveTab;
  const canUseActiveTab =
    (activeTab === "create" && canCreate) ||
    (activeTab === "edit" && canEdit) ||
    (activeTab === "player" && canPlay);
  const resolvedActiveTab: "player" | "create" | "edit" = canUseActiveTab
    ? activeTab
    : activeModuleId && canEdit
      ? "edit"
      : canCreate
        ? "create"
        : "player";

  // Handle unauthorized direct access
  if (!canPlay && !canCreate && !canEdit) {
    return (
      <div className="card-hover bg-bg-white border border-color-border-subtle p-8 text-center rounded-radius-md shadow-md max-w-lg mx-auto space-y-4 my-12">
        <ShieldAlert size={48} className="mx-auto text-color-danger" />
        <h3 className="font-display font-semibold text-lg text-brand-navy">Access Restricted</h3>
        <p className="text-xs text-text-muted">
          Your current role (<strong>{currentRole || "Guest"}</strong>) does not have access permissions for the Course Studio.
        </p>
      </div>
    );
  }

  // Guard tab switcher mutations
  const handleTabChange = (tab: "player" | "create" | "edit") => {
    if (tab === "create" && !canCreate) {
      showToast("error", "You do not have permission to create courses");
      return;
    }
    if (tab === "edit" && !canEdit) {
      showToast("error", "You do not have permission to edit courses");
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher - only show if user has both admin-style permissions and player access */}
      {!isTrainee && (canCreate || canEdit) && (
        <div className="flex border-b border-color-border-subtle bg-bg-surface p-1 rounded-radius-md gap-1 max-w-md">
          {canCreate && (
            <button
              onClick={() => handleTabChange("create")}
              className={`flex-1 py-2 text-xs font-semibold rounded-radius-sm transition-default flex items-center justify-center gap-1.5 ${
                resolvedActiveTab === "create"
                  ? "bg-bg-white text-brand-navy shadow-sm font-bold border border-color-border-subtle"
                  : "text-text-secondary hover:text-brand-navy"
              }`}
            >
              <PlusCircle size={14} />
              <span>Create Course</span>
            </button>
          )}

          {canEdit && (
            <button
              onClick={() => handleTabChange("edit")}
              className={`flex-1 py-2 text-xs font-semibold rounded-radius-sm transition-default flex items-center justify-center gap-1.5 ${
                resolvedActiveTab === "edit"
                  ? "bg-bg-white text-brand-navy shadow-sm font-bold border border-color-border-subtle"
                  : "text-text-secondary hover:text-brand-navy"
              }`}
            >
              <Edit3 size={14} />
              <span>Edit Course</span>
            </button>
          )}

          <button
            onClick={() => handleTabChange("player")}
            className={`flex-1 py-2 text-xs font-semibold rounded-radius-sm transition-default flex items-center justify-center gap-1.5 ${
              resolvedActiveTab === "player"
                ? "bg-bg-white text-brand-navy shadow-sm font-bold border border-color-border-subtle"
                : "text-text-secondary hover:text-brand-navy"
            }`}
          >
            <PlayCircle size={14} />
            <span>Player</span>
          </button>
        </div>
      )}

      {/* Render subcomponents based on active tab */}
      {resolvedActiveTab === "create" && canCreate && (
        <ModuleCreationSection
          onAddModule={(newMod) => {
            if (canCreate) {
              onAddModule(newMod);
            } else {
              showToast("error", "Permission Denied: Cannot create course.");
            }
          }}
          onSelectModule={onSelectModule}
          showToast={showToast}
          onSuccess={() => handleTabChange("edit")}
        />
      )}

      {resolvedActiveTab === "edit" && canEdit && (
        <ModuleEditSection
          modules={modules}
          activeModuleId={activeModuleId}
          onSelectModule={onSelectModule}
          onUpdateModule={(updatedMod) => {
            if (canEdit) {
              onUpdateModule(updatedMod);
            } else {
              showToast("error", "Permission Denied: Cannot update course.");
            }
          }}
          showToast={showToast}
          onRedirectToPlayer={() => handleTabChange("player")}
          canEdit={canEdit}
        />
      )}

      {resolvedActiveTab === "player" && canPlay && (
        <ModulePlayerSection
          modules={modules}
          assignedTraining={assignedTraining}
          onUpdateTrainingProgress={onUpdateTrainingProgress}
          showToast={showToast}
          isTrainee={isTrainee}
        />
      )}
    </div>
  );
}
