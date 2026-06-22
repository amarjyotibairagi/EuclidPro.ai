"use client";
import React, { useState } from "react";
import { Search, Award, Clock, MapPin } from "lucide-react";
import { CertificateTemplate } from "../../data/certificates";
import { Competency } from "../../data/compliance";

interface CertificateTemplatesScreenProps {
  templates: CertificateTemplate[];
  competencies: Competency[];
}

export default function CertificateTemplatesScreen({
  templates,
  competencies
}: CertificateTemplatesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const getCompetencyName = (compId: string) => {
    const found = competencies.find((c) => c.id === compId);
    return found ? found.name : "Unmapped Competency";
  };

  const filteredTemplates = templates.filter((t) => {
    const compName = getCompetencyName(t.associatedCompetencyId);
    return (
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      compName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Search Bar */}
      <div className="card-hover bg-bg-white p-4 rounded-radius-md border border-color-border-subtle shadow-sm flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search templates by title, competency..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      {/* Grid of Templates */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => {
            const compName = getCompetencyName(template.associatedCompetencyId);
            return (
              <div
                key={template.id}
                className="card-hover bg-bg-white p-6 rounded-radius-md border border-color-border-subtle shadow-md flex flex-col justify-between min-h-[200px] transition-default relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-16 h-16 bg-brand-teal/5 rounded-bl-full" />
                
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="p-2 rounded-radius-sm bg-brand-gold/15 text-brand-gold">
                      <Award size={20} />
                    </div>
                    <span className="text-[10px] text-text-muted font-mono bg-bg-surface px-2 py-0.5 rounded border border-color-border-subtle">
                      {template.id}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-extrabold text-sm text-brand-navy">
                      {template.title}
                    </h3>
                    <p className="text-xs text-text-muted mt-2 leading-relaxed line-clamp-3">
                      {template.description}
                    </p>
                  </div>
                </div>

                <div className="border-t border-color-border-subtle mt-4 pt-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <Clock size={12} className="text-brand-teal shrink-0" />
                    <span>Validity: <strong className="text-brand-navy">{template.validityPeriodDays} days</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <MapPin size={12} className="text-brand-teal shrink-0" />
                    <span className="truncate">
                      Competency: <strong className="text-brand-navy">{compName}</strong>
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-hover bg-bg-white border border-color-border-subtle rounded-radius-md p-12 text-center text-text-muted text-sm shadow-md">
          <Award className="mx-auto text-text-muted mb-2 opacity-50" size={36} />
          No certificate templates match your filters.
        </div>
      )}

    </div>
  );
}
