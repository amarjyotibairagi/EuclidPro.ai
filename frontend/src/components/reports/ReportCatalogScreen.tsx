"use client";
import React, { useState } from "react";
import { Search, Filter, FileText, ChevronRight } from "lucide-react";
import { ReportTemplate } from "../../data/reports";

interface ReportCatalogScreenProps {
  templates: ReportTemplate[];
  onSelectTemplate: (template: ReportTemplate) => void;
}

export default function ReportCatalogScreen({
  templates,
  onSelectTemplate
}: ReportCatalogScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ["All", "Compliance", "Assessment", "Audit", "Training"];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Compliance":
        return "bg-brand-teal/15 text-brand-teal";
      case "Assessment":
        return "bg-brand-gold/15 text-brand-gold-dark text-brand-gold font-bold";
      case "Audit":
        return "bg-brand-navy/10 text-brand-navy";
      default:
        return "bg-bg-subtle text-text-secondary";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Row */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search report templates by title or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>

        {/* Category Pill Filters */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          <Filter size={14} className="text-text-secondary mr-1 hidden sm:inline" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-radius-full text-xs font-semibold transition-default ${
                selectedCategory === cat
                  ? "bg-brand-navy text-bg-white shadow-sm"
                  : "bg-bg-surface text-text-secondary border border-color-border-subtle hover:bg-bg-subtle hover:text-brand-navy"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Templates */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between h-48 transition-default relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-bg-surface rounded-full translate-x-8 -translate-y-8" />
              
              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-radius-full text-[9px] font-bold uppercase tracking-wider ${getCategoryColor(template.category)}`}>
                    {template.category}
                  </span>
                  <span className="text-[10px] text-text-muted font-mono">
                    Format: {template.defaultFormat}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-brand-navy flex items-center gap-1.5">
                    <FileText size={16} className="text-brand-teal shrink-0" />
                    {template.title}
                  </h3>
                  <p className="text-xs text-text-muted mt-2 leading-relaxed line-clamp-2">
                    {template.description}
                  </p>
                </div>
              </div>

              <div className="border-t border-color-border-subtle pt-4 flex items-center justify-between relative z-10">
                <span className="text-[10px] text-text-muted">
                  ID: {template.id}
                </span>
                <button
                  onClick={() => onSelectTemplate(template)}
                  className="px-3.5 py-1.5 bg-brand-gold text-brand-navy rounded-radius-md text-xs font-bold shadow-sm hover:shadow-gold-glow transition-default flex items-center gap-1"
                >
                  Configure & Generate
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-hover bg-bg-white border border-color-border-subtle rounded-radius-md p-12 text-center text-text-muted text-sm shadow-md">
          <FileText className="mx-auto text-text-muted mb-2 opacity-50" size={36} />
          No report templates match your filters. Try adjusting your search query.
        </div>
      )}
    </div>
  );
}
