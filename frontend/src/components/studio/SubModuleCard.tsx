"use client";
import React, { useState, useEffect } from "react";
import { Clock, Layers, Shield, Edit3 } from "lucide-react";
import { SubModuleOutline } from "../../types/fabrication";

interface SubModuleCardProps {
  index: number;
  subModule: SubModuleOutline;
  onEdit: (subModuleId: string, updatedFields: { title: string; learningObjective: string }) => void;
}

export default function SubModuleCard({ index, subModule, onEdit }: SubModuleCardProps) {
  const [title, setTitle] = useState(subModule.title);
  const [learningObjective, setLearningObjective] = useState(subModule.learningObjective);
  const [isTitleFocused, setIsTitleFocused] = useState(false);
  const [isObjectiveFocused, setIsObjectiveFocused] = useState(false);

  // Sync state if props change from outside (e.g. rejection/re-generation)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTitle(subModule.title);
      setLearningObjective(subModule.learningObjective);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [subModule.title, subModule.learningObjective]);

  const handleTitleChange = (val: string) => {
    if (val.length <= 100) {
      setTitle(val);
      onEdit(subModule.subModuleId, { title: val, learningObjective });
    }
  };

  const handleObjectiveChange = (val: string) => {
    if (val.length <= 300) {
      setLearningObjective(val);
      onEdit(subModule.subModuleId, { title, learningObjective: val });
    }
  };

  // Format index (e.g. 01, 02)
  const formattedIndex = String(index + 1).padStart(2, "0");

  return (
    <div className="bg-bg-white border border-color-border-subtle hover:border-brand-teal/30 p-5 rounded-radius-md shadow-sm transition-all space-y-4 relative">
      <div className="flex items-start gap-4">
        {/* Module Index Badge */}
        <div className="w-8 h-8 rounded-radius-full bg-brand-navy text-bg-white flex items-center justify-center font-mono text-xs font-bold shrink-0">
          {formattedIndex}
        </div>

        {/* Input Fields */}
        <div className="flex-1 space-y-3">
          {/* Editable Title */}
          <div className="relative group">
            <label htmlFor={`sm-title-${subModule.subModuleId}`} className="sr-only">
              Sub-module {formattedIndex} Title
            </label>
            <div className="flex items-center gap-1.5 border-b border-transparent hover:border-color-border-default focus-within:border-brand-teal pb-0.5 transition-all">
              <input
                id={`sm-title-${subModule.subModuleId}`}
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                onFocus={() => setIsTitleFocused(true)}
                onBlur={() => setIsTitleFocused(false)}
                maxLength={100}
                placeholder="Enter sub-module title..."
                className="w-full text-xs font-bold text-brand-navy bg-transparent focus:outline-none pr-8"
              />
              <Edit3 size={12} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0 pointer-events-none" />
            </div>
            {isTitleFocused && (
              <div className="absolute right-0 top-full mt-0.5 bg-brand-navy text-bg-white text-[9px] px-1 py-0.5 rounded-radius-sm z-10 font-mono">
                {title.length}/100
              </div>
            )}
          </div>

          {/* Editable Learning Objective */}
          <div className="relative group">
            <label htmlFor={`sm-obj-${subModule.subModuleId}`} className="sr-only">
              Sub-module {formattedIndex} Learning Objective
            </label>
            <div className="flex items-start gap-1.5 p-2 bg-bg-surface/50 hover:bg-bg-surface border border-color-border-subtle focus-within:border-brand-teal rounded-radius-sm transition-all">
              <textarea
                id={`sm-obj-${subModule.subModuleId}`}
                value={learningObjective}
                onChange={(e) => handleObjectiveChange(e.target.value)}
                onFocus={() => setIsObjectiveFocused(true)}
                onBlur={() => setIsObjectiveFocused(false)}
                maxLength={300}
                rows={2}
                placeholder="Enter core learning objective..."
                className="w-full text-[11px] text-text-secondary bg-transparent focus:outline-none resize-none leading-relaxed"
              />
            </div>
            {isObjectiveFocused && (
              <div className="absolute right-2 bottom-2 bg-brand-navy text-bg-white text-[9px] px-1 py-0.5 rounded-radius-sm z-10 font-mono">
                {learningObjective.length}/300
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Metadata & Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-color-border-subtle text-[11px] text-text-muted">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-medium text-brand-navy">
            <Clock size={12} className="text-brand-teal shrink-0" />
            ~{subModule.estimatedMinutes} mins
          </span>
          <span className="flex items-center gap-1">
            <Layers size={12} className="shrink-0" />
            {subModule.slideCount} slides
          </span>
        </div>

        {/* Regulation References */}
        {subModule.regulationReferences.length > 0 && (
          <div className="flex flex-wrap gap-1 items-center" aria-label="Regulatory Compliance Targets">
            <Shield size={10} className="text-brand-teal shrink-0" />
            {subModule.regulationReferences.map((ref) => (
              <span
                key={ref}
                className="px-1.5 py-0.5 bg-brand-teal/5 text-brand-teal border border-brand-teal/15 rounded-radius-full text-[9px] font-semibold"
              >
                {ref}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
