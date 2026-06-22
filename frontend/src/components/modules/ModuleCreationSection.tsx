"use client";

import React, { useState } from "react";
import { Sparkles, Upload, CheckCircle2 } from "lucide-react";
import { TrainingModule } from "../../data/modules";
import { createMockId } from "../../utils/id";

interface ModuleCreationSectionProps {
  onAddModule: (newModule: TrainingModule) => void;
  onSelectModule: (id: string | null) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onSuccess: () => void;
}

export default function ModuleCreationSection({
  onAddModule,
  onSelectModule,
  showToast,
  onSuccess
}: ModuleCreationSectionProps) {
  // Form states
  const [moduleName, setModuleName] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [industrySector, setIndustrySector] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [workArea, setWorkArea] = useState("");
  const [complexityLevel, setComplexityLevel] = useState("Intermediate");
  const [creatorInstructions, setCreatorInstructions] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!moduleName.trim()) {
      showToast("error", "Course name is required");
      return;
    }

    const newModuleId = createMockId("mod");

    // Constructing a new TrainingModule compatible with existing code structure
    const newModule: TrainingModule = {
      id: newModuleId,
      title: moduleName.trim(),
      description: creatorInstructions.trim() || `Draft course created for ${targetAudience || "general audience"}.`,
      status: "DRAFT",
      language: "en",
      languagesEnabled: ["en"],
      owner: "System Author",
      version: "v1.0.0-draft",
      lastUpdated: new Date().toISOString().split("T")[0],
      passMarks: 10,
      totalMarks: 10,
      targetAudience: targetAudience.trim() || undefined,
      industrySector: industrySector.trim() || undefined,
      jurisdiction: jurisdiction.trim() || undefined,
      workArea: workArea.trim() || undefined,
      complexityLevel: complexityLevel,
      creatorInstructions: creatorInstructions.trim() || undefined,
      referenceDocuments: [],
      // Include initial placeholder slide and quiz question so existing editor/player can work
      slides: [
        {
          id: `slide-${newModuleId}-1`,
          title: "Introduction to " + moduleName.trim(),
          body: "This is the initial slide for your new course. Edit this slide content to reflect actual training materials, compliance requirements, or operational procedures.",
          templateId: "title_hero",
          mediaType: "none",
          mediaUrl: "",
          speakerNotes: "Welcome note and overview of course objectives."
        }
      ],
      questions: [
        {
          id: `q-${newModuleId}-1`,
          question: "Which of the following describes the purpose of this course?",
          options: [
            "To understand new operational and safety procedures",
            "To ignore regulations and baseline protocols",
            "To bypass standard audit evidence procedures"
          ],
          correctAnswer: "To understand new operational and safety procedures",
          explanation: "Courses are designed to establish competency in specific work areas and compliance domains."
        }
      ]
    };

    // Trigger state mutation
    onAddModule(newModule);
    onSelectModule(newModuleId);
    showToast("success", `Successfully created draft course: ${newModule.title}`);
    onSuccess(); // Redirect or switch tab
  };

  return (
    <div className="card-hover bg-bg-white border border-color-border-subtle p-6 rounded-radius-md shadow-md space-y-6">
      <div>
        <h2 className="font-display font-bold text-lg text-brand-navy flex items-center gap-2">
          <Sparkles className="text-brand-gold" size={20} />
          Create New Draft Course
        </h2>
        <p className="text-xs text-text-muted mt-1">
          Provide baseline settings and guidelines. EuclidPro will instantiate a draft course layout with sample slides and assessment structures.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-3xl">
        {/* Form fields in the exact requested order */}
        
        {/* 1. Course name */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
            Course Name <span className="text-color-danger">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Hazard Communication and Chemical Handling"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 2. Target audience */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
              Target Audience
            </label>
            <input
              type="text"
              placeholder="e.g. Field Operators, Site Managers"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          {/* 3. Industry/sector */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
              Industry / Sector
            </label>
            <input
              type="text"
              placeholder="e.g. Petrochemical, Logistics, Manufacturing"
              value={industrySector}
              onChange={(e) => setIndustrySector(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 4. Jurisdiction/location */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
              Jurisdiction / Location
            </label>
            <input
              type="text"
              placeholder="e.g. EU / Germany, US / Texas"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          {/* 5. Operational area/work area */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
              Operational Area / Work Area
            </label>
            <input
              type="text"
              placeholder="e.g. Warehouse Zone B, Off-shore Rig"
              value={workArea}
              onChange={(e) => setWorkArea(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          {/* 6. Complexity level */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
              Complexity Level
            </label>
            <select
              value={complexityLevel}
              onChange={(e) => setComplexityLevel(e.target.value)}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="Basic">Basic / Awareness</option>
              <option value="Intermediate">Intermediate / Operational</option>
              <option value="Advanced">Advanced / Technical</option>
              <option value="Expert">Expert / Regulatory Lead</option>
            </select>
          </div>
        </div>

        {/* 7. Creator instructions */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-1 uppercase tracking-wide">
            Creator Instructions (AI Generation Guidelines)
          </label>
          <textarea
            rows={4}
            placeholder="Add detailed rules, regulatory links, scope definitions, or outlines here. These instruct how AI localization and slide rendering are executed."
            value={creatorInstructions}
            onChange={(e) => setCreatorInstructions(e.target.value)}
            className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* 8. Reference document upload/selection placeholder */}
        <div>
          <label className="block text-xs font-bold text-text-primary mb-2 uppercase tracking-wide">
            Reference Document Upload
          </label>
          <div className="border-2 border-dashed border-color-border-default bg-bg-base hover:bg-bg-subtle transition-default rounded-radius-md p-6 text-center cursor-not-allowed select-none">
            <Upload className="mx-auto text-text-muted mb-2" size={24} />
            <p className="text-xs font-semibold text-text-primary">Drag & drop files, or browse local folders</p>
            <p className="text-[10px] text-text-muted mt-1">
              Supports PDF, DOCX, TXT. Max file size: 10MB.
            </p>
            {/* TODO: Integrate actual cloud file upload and AI pipeline extraction for EuclidPro.ai User Input Version 2 */}
            <span className="inline-block mt-3 px-2 py-0.5 rounded bg-bg-surface border border-color-border-subtle text-[9px] font-mono text-text-muted">
              TODO: Wired to ingestion API on backend deployment
            </span>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:opacity-95 transition-default font-bold flex items-center gap-2"
          >
            <CheckCircle2 size={16} />
            Initialize Draft Course
          </button>
        </div>
      </form>
    </div>
  );
}
