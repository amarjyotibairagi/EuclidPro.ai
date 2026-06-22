"use client";

import React, { useState } from "react";
import { Plus, Edit2, Play, UploadCloud, Search, BookOpen } from "lucide-react";
import { TrainingModule } from "../../data/modules";

interface ModulesListProps {
  modules: TrainingModule[];
  onSelectEdit: (id: string, section?: "training" | "assessment" | "localization") => void;
  onSelectPreview: (id: string) => void;
  onSelectPublish: (id: string) => void;
  onAddModule: (module: TrainingModule) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  isAuthorStudio: boolean; // Hide create buttons if viewed in admin dashboard
}

export default function ModulesList({
  modules,
  onSelectEdit,
  onSelectPreview,
  onSelectPublish,
  onAddModule,
  showToast,
  isAuthorStudio
}: ModulesListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = modules
    .filter((m) => {
      const matchSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.owner.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "ALL" || m.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));

  const handleCreateNewModule = () => {
    const generatedId = `mod-${Date.now()}`;
    const newModule: TrainingModule = {
      id: generatedId,
      title: "New Training Module Draft",
      description: "Brief summary describing objectives and regulatory compliance standards.",
      status: "DRAFT",
      language: "en",
      languagesEnabled: ["en"],
      owner: "Liam O'Connor", // Logged in mock author
      version: "v0.1.0-draft",
      lastUpdated: new Date().toISOString().split("T")[0],
      slides: [
        {
          id: `slide-${Date.now()}-1`,
          title: "Introduction Slide",
          body: "Click Edit to customize the slide content title, body text, template layout and media asset URL.",
          templateId: "title_hero",
          mediaType: "none",
          mediaUrl: "",
          speakerNotes: "Explain slide outline here."
        }
      ],
      questions: [
        {
          id: `q-${Date.now()}-1`,
          question: "Confirm that learners must complete training before commencing assessments.",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "Rule BR-LC-01 mandates that learners complete training slides prior to unlocking assessments."
        }
      ],
      passMarks: 10,
      totalMarks: 10
    };

    onAddModule(newModule);
    showToast("success", "Created new blank module version draft.");
    onSelectEdit(generatedId);
  };

  const getStatusBadgeStyles = (status: TrainingModule["status"]) => {
    switch (status) {
      case "PUBLISHED":
        return "bg-color-success-bg text-color-success";
      case "DRAFT":
        return "bg-color-warning-bg text-brand-gold";
      case "ARCHIVED":
      default:
        return "bg-color-unknown-bg text-color-unknown";
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by title, description, or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-bg-white border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
            />
            <Search size={16} className="absolute left-3 top-3 text-text-muted" />
          </div>

          <div className="flex items-center gap-1.5 bg-bg-white border border-color-border-default rounded-radius-sm px-3 h-10">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold text-color-secondary bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Publication States</option>
              <option value="DRAFT">Drafts</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        {isAuthorStudio && (
          <button
            onClick={handleCreateNewModule}
            className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold text-sm transition-default flex items-center justify-center gap-2 shrink-0 self-end sm:self-auto"
          >
            <Plus size={18} />
            Create Training Module
          </button>
        )}
      </div>

      {/* Grid Cards for visual overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((mod) => (
          <div
            key={mod.id}
            className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between transition-default"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold ${getStatusBadgeStyles(mod.status)}`}>
                  {mod.status}
                </span>
                <span className="text-[10px] font-mono text-text-muted">{mod.lastUpdated}</span>
              </div>
              <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5 line-clamp-1" title={mod.title}>
                {mod.title}
              </h3>
              <p className="text-xs text-text-muted line-clamp-3 mb-4 h-12">
                {mod.description}
              </p>
              
              <div className="border-t border-color-border-subtle pt-3 flex flex-wrap gap-2 justify-between items-center text-[10px] text-text-secondary font-medium">
                <div>Version: <span className="font-mono text-brand-navy font-bold">{mod.version}</span></div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-bg-base px-1.5 py-0.5 rounded text-text-muted uppercase font-bold">{mod.language}</span>
                  {mod.languagesEnabled.length > 1 && (
                    <span className="text-text-muted">+{mod.languagesEnabled.length - 1} translation(s)</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-5 pt-3 border-t border-color-border-subtle">
              {isAuthorStudio ? (
                <>
                  <button
                    onClick={() => onSelectEdit(mod.id)}
                    className="flex-1 h-8 rounded bg-bg-surface hover:bg-bg-subtle text-brand-navy font-bold text-xs transition-default flex items-center justify-center gap-1"
                    title="Open in Slide Editor"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    onClick={() => onSelectPreview(mod.id)}
                    className="flex-1 h-8 rounded bg-color-secondary-bg hover:bg-color-secondary-hover/20 text-color-secondary font-bold text-xs transition-default flex items-center justify-center gap-1"
                    title="Launch Simulator Preview"
                  >
                    <Play size={13} />
                    Preview
                  </button>
                  {mod.status === "DRAFT" && (
                    <button
                      onClick={() => onSelectPublish(mod.id)}
                      className="p-1.5 rounded hover:bg-bg-surface text-brand-gold"
                      title="Compile & Publish"
                    >
                      <UploadCloud size={16} />
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => onSelectPreview(mod.id)}
                  className="w-full h-8 rounded bg-color-secondary-bg hover:bg-color-secondary-hover/20 text-color-secondary font-bold text-xs transition-default flex items-center justify-center gap-1.5"
                >
                  <BookOpen size={13} />
                  Inspect Syllabus
                </button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card-hover col-span-full bg-bg-white border border-color-border-subtle p-12 text-center text-text-muted rounded-radius-md shadow-sm">
            No modules found matching selected filters.
          </div>
        )}
      </div>
    </div>
  );
}
