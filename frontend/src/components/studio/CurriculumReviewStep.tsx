"use client";
import React, { useState, useMemo } from "react";
import { BookOpen, Shield, HelpCircle, FileText } from "lucide-react";
import { FabricationRequestDetail, SubModuleEdit } from "../../types/fabrication";
import { approveCurriculum } from "../../lib/fabrication-api";
import SubModuleCard from "./SubModuleCard";
import CurriculumRejectForm from "./CurriculumRejectForm";
import CurriculumApproveBar from "./CurriculumApproveBar";

interface CurriculumReviewStepProps {
  detail: FabricationRequestDetail;
  onApproveSuccess: () => void;
  onRejectSuccess: () => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CurriculumReviewStep({
  detail,
  onApproveSuccess,
  onRejectSuccess,
  showToast
}: CurriculumReviewStepProps) {
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  // Maintain local state of edits so we don't modify the master response directly
  const [edits, setEdits] = useState<Record<string, SubModuleEdit>>({});

  const curriculum = detail.curriculum;
  const subModules = useMemo(() => curriculum?.subModules || [], [curriculum?.subModules]);

  const handleSubModuleEdit = (
    subModuleId: string,
    updatedFields: { title: string; learningObjective: string }
  ) => {
    const original = subModules.find((sm) => sm.subModuleId === subModuleId);
    if (!original) return;

    setEdits((prev) => ({
      ...prev,
      [subModuleId]: {
        subModuleId,
        title: updatedFields.title,
        learningObjective: updatedFields.learningObjective,
        estimatedMinutes: original.estimatedMinutes
      }
    }));
  };

  // Extract all distinct regulation references dynamically
  const distinctRegulations = useMemo(() => {
    const regs = subModules.flatMap((sm) => sm.regulationReferences);
    return Array.from(new Set(regs));
  }, [subModules]);

  // Extract total minutes dynamically (accounting for any potential edits)
  const totalMinutes = useMemo(() => {
    return subModules.reduce((acc, sm) => {
      const edit = edits[sm.subModuleId];
      return acc + (edit ? edit.estimatedMinutes : sm.estimatedMinutes);
    }, 0);
  }, [subModules, edits]);

  // Collect the final payload edits
  const finalEditsList = useMemo(() => {
    return subModules.map((sm) => {
      const edit = edits[sm.subModuleId];
      return (
        edit || {
          subModuleId: sm.subModuleId,
          title: sm.title,
          learningObjective: sm.learningObjective,
          estimatedMinutes: sm.estimatedMinutes
        }
      );
    });
  }, [subModules, edits]);

  const handleApproveConfirm = async () => {
    setIsApproving(true);
    try {
      await approveCurriculum(detail.requestId, finalEditsList);
      showToast("success", "Curriculum blueprint approved successfully!");
      onApproveSuccess();
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Failed to approve curriculum. Please try again.");
      throw err;
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title Banner */}
      <div className="bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm">
        <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider block mb-1">
          Review Curriculum Outlines (Gate G1)
        </span>
        <h2 className="text-base font-bold text-brand-navy leading-snug">
          {detail.title}
        </h2>
        <p className="text-xs text-text-secondary mt-1 max-w-3xl leading-relaxed">
          The core module blueprint has been structured based on your target competencies and regional requirements. You can customize submodule titles and objectives inline before approving slide generation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left Panel: SubModules List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1">
              <BookOpen size={14} className="text-brand-teal" /> Sub-Modules Outline
            </span>
            <span className="text-[10px] text-text-muted">Changes saved to draft on keystroke</span>
          </div>

          <div className="space-y-4">
            {subModules.length === 0 ? (
              <div className="bg-bg-white border border-color-border-subtle p-8 rounded text-center text-text-muted text-xs">
                No sub-modules generated in this blueprint.
              </div>
            ) : (
              subModules.map((sm, index) => (
                <SubModuleCard
                  key={sm.subModuleId}
                  index={index}
                  subModule={sm}
                  onEdit={handleSubModuleEdit}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Panel: Side Summary Card */}
        <div className="lg:col-span-2 space-y-5 lg:sticky lg:top-4">
          <div className="bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy border-b border-color-border-subtle pb-1.5 flex items-center gap-1.5">
              <FileText size={14} className="text-brand-teal" />
              Blueprint Summary
            </h4>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex justify-between items-center py-1.5 border-b border-dashed border-color-border-subtle">
                <span className="text-text-secondary">Structure:</span>
                <span className="font-bold text-brand-navy">{subModules.length} Sub-modules</span>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-dashed border-color-border-subtle">
                <span className="text-text-secondary">Total duration:</span>
                <span className="font-bold text-brand-navy font-mono">~{totalMinutes} minutes</span>
              </div>

              {/* Dynamic Regulation references */}
              <div className="space-y-1.5 pt-1">
                <span className="text-text-secondary block">Regulations referenced:</span>
                {distinctRegulations.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {distinctRegulations.map((reg) => (
                      <span
                        key={reg}
                        className="inline-flex items-center gap-1 py-0.5 px-2 bg-brand-teal/5 text-brand-teal border border-brand-teal/15 rounded-radius-full text-[10px] font-semibold"
                      >
                        <Shield size={10} />
                        {reg}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-text-muted text-[10px] italic">No active regulation flags.</span>
                )}
              </div>
            </div>

            {/* QA Guidelines Info */}
            <div className="p-3 bg-bg-surface border border-color-border-subtle rounded-radius-sm flex gap-2 items-start text-[10px] text-text-secondary leading-relaxed">
              <HelpCircle size={14} className="shrink-0 mt-0.5 text-brand-teal" />
              <span>
                <strong>Editor guidelines:</strong> Slide contents, images, and knowledge check assessments will be automatically compiled based on these submodule learning objectives. Keep them concise.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky footer action bar */}
      <CurriculumApproveBar
        requestId={detail.requestId}
        subModulesCount={subModules.length}
        onRejectClick={() => setIsRejectModalOpen(true)}
        onApproveConfirm={handleApproveConfirm}
        isApproving={isApproving}
      />

      {/* Reject Slide-over/Modal */}
      <CurriculumRejectForm
        isOpen={isRejectModalOpen}
        requestId={detail.requestId}
        courseTitle={detail.title}
        subModulesCount={subModules.length}
        onClose={() => setIsRejectModalOpen(false)}
        onRejectSuccess={() => {
          setIsRejectModalOpen(false);
          onRejectSuccess();
        }}
        showToast={showToast}
      />
    </div>
  );
}
