"use client";
import React, { useState, useEffect, useRef } from "react";
import { Search, X, Check, ChevronDown } from "lucide-react";
import { mockCompetencies } from "../../lib/fabrication-api";

interface CompetencySelectorProps {
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  id?: string;
}

export default function CompetencySelector({
  selectedIds,
  onSelectionChange,
  id = "competency-select"
}: CompetencySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = mockCompetencies.filter((comp) =>
    comp.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (compId: string) => {
    if (selectedIds.includes(compId)) {
      onSelectionChange(selectedIds.filter((id) => id !== compId));
    } else {
      if (selectedIds.length < 10) {
        onSelectionChange([...selectedIds, compId]);
      }
    }
  };

  const removeCompetency = (compId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectionChange(selectedIds.filter((id) => id !== compId));
  };

  return (
    <div className="relative" ref={containerRef} id={id}>
      <div
        className="min-h-10 w-full p-2 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus-within:ring-2 focus-within:ring-brand-teal focus-within:border-transparent flex flex-wrap gap-1.5 items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
        tabIndex={0}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={`${id}-listbox`}
        aria-haspopup="listbox"
        aria-label="Target competencies selection (1 to 10 choices)"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
      >
        <div className="flex flex-wrap gap-1.5 flex-1">
          {selectedIds.length === 0 ? (
            <span className="text-text-muted/60 pl-1 text-xs">Search and select competencies...</span>
          ) : (
            selectedIds.map((sid) => {
              const comp = mockCompetencies.find((c) => c.id === sid);
              if (!comp) return null;
              return (
                <span
                  key={sid}
                  className="inline-flex items-center gap-1 py-0.5 px-2 bg-brand-navy text-bg-white rounded-radius-sm text-[11px] font-semibold"
                >
                  {comp.name}
                  <button
                    type="button"
                    onClick={(e) => removeCompetency(sid, e)}
                    className="p-0.5 text-bg-white hover:text-brand-teal focus:outline-none"
                    aria-label={`Remove ${comp.name}`}
                  >
                    <X size={10} />
                  </button>
                </span>
              );
            })
          )}
        </div>
        <ChevronDown size={14} className="text-text-muted shrink-0" />
      </div>

      {isOpen && (
        <div
          id={`${id}-listbox`}
          className="absolute z-50 w-full mt-1.5 bg-bg-white border border-color-border-default rounded-radius-sm shadow-lg max-h-60 overflow-y-auto flex flex-col"
          role="listbox"
        >
          <div className="p-2 border-b border-color-border-subtle flex items-center gap-2 bg-bg-surface sticky top-0 z-10">
            <Search size={14} className="text-text-secondary shrink-0" />
            <input
              type="text"
              placeholder="Filter competencies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full text-xs bg-transparent border-none focus:outline-none text-brand-navy"
              aria-label="Filter competencies input"
            />
          </div>

          <div className="divide-y divide-color-border-subtle">
            {filtered.length === 0 ? (
              <div className="p-3 text-xs text-text-muted text-center">No competencies found</div>
            ) : (
              filtered.map((comp) => {
                const isSelected = selectedIds.includes(comp.id);
                return (
                  <div
                    key={comp.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelect(comp.id);
                    }}
                    className={`p-2.5 flex items-center justify-between text-xs cursor-pointer select-none transition-default ${
                      isSelected
                        ? "bg-brand-teal/5 text-brand-navy font-bold"
                        : "hover:bg-bg-surface text-brand-navy"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span>{comp.name}</span>
                      <span className="text-[10px] text-text-muted font-normal">{comp.level}</span>
                    </div>
                    {isSelected ? (
                      <Check size={14} className="text-brand-teal" />
                    ) : (
                      selectedIds.length >= 10 && (
                        <span className="text-[9px] text-text-muted">Limit reached</span>
                      )
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
