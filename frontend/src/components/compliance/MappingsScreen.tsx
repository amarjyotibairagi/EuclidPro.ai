"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Check } from "lucide-react";
import { Competency, CertificationRule, CompetencyMapping } from "../../data/compliance";
import { Team, JobRole, Site } from "../../data/admin";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import AdminDrawer from "../admin/AdminDrawer";

interface MappingsScreenProps {
  mappings: CompetencyMapping[];
  competencies: Competency[];
  certRules: CertificationRule[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  onAddMapping: (mapping: CompetencyMapping) => void;
  onEditMapping: (mapping: CompetencyMapping) => void;
  onDeleteMapping: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function MappingsScreen({
  mappings,
  competencies,
  certRules,
  teams,
  jobRoles,
  sites,
  onAddMapping,
  onEditMapping,
  onDeleteMapping,
  showToast
}: MappingsScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Drawer Form State
  const [isOpen, setIsOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<CompetencyMapping | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    targetType: "jobRole" as CompetencyMapping["targetType"],
    targetId: "",
    selectedCompetencyIds: [] as string[],
    certificationRuleId: "" // Empty string = null
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const getTargetName = (type: CompetencyMapping["targetType"], id: string) => {
    switch (type) {
      case "jobRole":
        return jobRoles.find((jobRole) => jobRole.id === id)?.title || `Unknown Job Role (${id})`;
      case "team":
        return teams.find((t) => t.id === id)?.name || `Unknown Team (${id})`;
      case "site":
        return sites.find((site) => site.id === id)?.name || `Unknown Site (${id})`;
      default:
        return id;
    }
  };

  const getTargetTypeLabel = (type: CompetencyMapping["targetType"]) => {
    switch (type) {
      case "jobRole":
        return "Job Role";
      case "team":
        return "Team";
      case "site":
        return "Site";
      default:
        return type;
    }
  };

  const filtered = mappings
    .filter((m) => {
      const name = getTargetName(m.targetType, m.targetId).toLowerCase();
      const matchSearch = name.includes(searchQuery.toLowerCase()) || m.targetType.includes(searchQuery.toLowerCase());
      const matchType = typeFilter === "ALL" || m.targetType === typeFilter;
      return matchSearch && matchType;
    });

  const headers: TableHeader[] = [
    { key: "targetType", label: "Scope", sortable: false },
    { key: "targetId", label: "Mapping Target Name", sortable: false },
    { key: "competencyIds", label: "Mapped Competencies", sortable: false },
    { key: "certificationRuleId", label: "Cert Rule Constraint", sortable: false },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const handleOpenAdd = () => {
    setEditingMapping(null);
    setFormData({
      id: "",
      targetType: "jobRole",
      targetId: jobRoles[0]?.id || "",
      selectedCompetencyIds: [],
      certificationRuleId: ""
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const handleOpenEdit = (mapping: CompetencyMapping) => {
    setEditingMapping(mapping);
    setFormData({
      id: mapping.id,
      targetType: mapping.targetType,
      targetId: mapping.targetId,
      selectedCompetencyIds: mapping.competencyIds,
      certificationRuleId: mapping.certificationRuleId || ""
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const handleDelete = (mapping: CompetencyMapping) => {
    const targetName = getTargetName(mapping.targetType, mapping.targetId);
    if (confirm(`Are you sure you want to remove mapping for ${targetName}?`)) {
      onDeleteMapping(mapping.id);
      showToast("success", `Mapping for ${targetName} removed.`);
    }
  };

  const handleTargetTypeChange = (type: CompetencyMapping["targetType"]) => {
    let defId = "";
    if (type === "jobRole") defId = jobRoles[0]?.id || "";
    if (type === "team") defId = teams[0]?.id || "";
    if (type === "site") defId = sites[0]?.id || "";
    setFormData((prev) => ({ ...prev, targetType: type, targetId: defId }));
  };

  const toggleCompetency = (compId: string) => {
    setFormData((prev) => {
      const selected = prev.selectedCompetencyIds.includes(compId)
        ? prev.selectedCompetencyIds.filter((id) => id !== compId)
        : [...prev.selectedCompetencyIds, compId];
      return { ...prev, selectedCompetencyIds: selected };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.targetId) {
      errors.targetId = "Target selection is required";
    }

    if (formData.selectedCompetencyIds.length === 0) {
      errors.competencies = "Please map at least one competency";
    }

    // Integrity constraint: cannot map the same target multiple times
    const duplicate = mappings.some(
      (m) =>
        (!editingMapping || m.id !== editingMapping.id) &&
        m.targetType === formData.targetType &&
        m.targetId === formData.targetId
    );

    if (duplicate) {
      errors.targetId = `A mapping for this ${getTargetTypeLabel(formData.targetType)} target already exists.`;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("error", "Please correct the errors before saving.");
      return;
    }

    const targetName = getTargetName(formData.targetType, formData.targetId);

    if (editingMapping) {
      onEditMapping({
        ...editingMapping,
        targetType: formData.targetType,
        targetId: formData.targetId,
        competencyIds: formData.selectedCompetencyIds,
        certificationRuleId: formData.certificationRuleId || null
      });
      showToast("success", `Mapping rules updated for ${targetName}`);
    } else {
      const generatedId = `map-${Date.now()}`;
      onAddMapping({
        id: generatedId,
        targetType: formData.targetType,
        targetId: formData.targetId,
        competencyIds: formData.selectedCompetencyIds,
        certificationRuleId: formData.certificationRuleId || null
      });
      showToast("success", `Compliance mapping created for ${targetName}`);
    }

    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Filters & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search target names..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-bg-white border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
            />
            <Search size={16} className="absolute left-3 top-3 text-text-muted" />
          </div>

          <div className="flex items-center gap-1.5 bg-bg-white border border-color-border-default rounded-radius-sm px-3 h-10">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs font-semibold text-color-secondary bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Mapping Scopes</option>
              <option value="jobRole">Job Role-Specific</option>
              <option value="team">Team-Specific</option>
              <option value="site">Site-Specific</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold text-sm transition-default flex items-center justify-center gap-2 shrink-0 self-end sm:self-auto"
        >
          <Plus size={18} />
          Create Compliance Mapping
        </button>
      </div>

      {/* Mappings Table */}
      <AdminTable<CompetencyMapping>
        headers={headers}
        data={filtered}
        emptyMessage="No competency mappings created."
        renderRow={(map, idx) => {
          const targetName = getTargetName(map.targetType, map.targetId);
          const mappedCompCodes = map.competencyIds
            .map((id) => competencies.find((c) => c.id === id)?.code || id)
            .join(", ");
          const ruleName = certRules.find((r) => r.id === map.certificationRuleId)?.name || "None (Competency Only)";

          return (
            <tr
              key={map.id}
              className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}
            >
              <td className="p-4">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-color-info-bg text-brand-navy">
                  {getTargetTypeLabel(map.targetType)}
                </span>
              </td>
              <td className="p-4 font-semibold text-brand-navy text-sm">{targetName}</td>
              <td className="p-4 text-xs font-mono text-text-secondary">{mappedCompCodes}</td>
              <td className="p-4 text-xs font-medium text-text-muted">{ruleName}</td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(map)}
                    className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default"
                    title="Edit Mapping"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(map)}
                    className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default"
                    title="Remove Mapping"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          );
        }}
      />

      {/* Drawer Mappings Form */}
      <AdminDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingMapping ? "Edit Compliance Mapping" : "Create Compliance Mapping"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Target Type */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Mapping Target Scope <span className="text-color-danger">*</span>
            </label>
            <select
              value={formData.targetType}
              onChange={(e) => handleTargetTypeChange(e.target.value as CompetencyMapping["targetType"])}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="jobRole">Job Role / Grade</option>
              <option value="team">Team / Department</option>
              <option value="site">Primary Site</option>
            </select>
          </div>

          {/* Dynamic Target Selection */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Select Specific Target <span className="text-color-danger">*</span>
            </label>
            <select
              value={formData.targetId}
              onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
              className={`w-full h-10 px-3 bg-color-bg-input border ${
                formErrors.targetId ? "border-color-danger focus:ring-color-danger" : "border-color-border-default focus:ring-brand-teal"
              } rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 cursor-pointer`}
            >
              {formData.targetType === "jobRole" &&
                jobRoles.map((jobRole) => (
                  <option key={jobRole.id} value={jobRole.id}>
                    {jobRole.title} ({jobRole.grade})
                  </option>
                ))}
              {formData.targetType === "team" &&
                teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              {formData.targetType === "site" &&
                sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
            </select>
            {formErrors.targetId && (
              <span className="text-[10px] text-color-danger mt-1 block">{formErrors.targetId}</span>
            )}
          </div>

          {/* Competency Selection */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-2 uppercase tracking-wide">
              Mandate Competencies <span className="text-color-danger">*</span>
            </label>
            <div className="border border-color-border-default rounded-radius-sm bg-color-bg-input divide-y divide-color-border-subtle max-h-48 overflow-y-auto">
              {competencies
                .filter((c) => c.status === "Active")
                .map((comp) => {
                  const isSelected = formData.selectedCompetencyIds.includes(comp.id);
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => toggleCompetency(comp.id)}
                      className="w-full flex items-center justify-between p-3 text-left hover:bg-bg-surface transition-default text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-brand-navy me-2">{comp.code}</span>
                        <span className="text-text-primary font-medium">{comp.name}</span>
                      </div>
                      {isSelected && (
                        <span className="text-color-success">
                          <Check size={16} />
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
            {formErrors.competencies && (
              <span className="text-[10px] text-color-danger mt-1 block">{formErrors.competencies}</span>
            )}
          </div>

          {/* Certification Rule Constraint */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Certification Rule Constraint (Optional)
            </label>
            <select
              value={formData.certificationRuleId}
              onChange={(e) => setFormData({ ...formData, certificationRuleId: e.target.value })}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="">None (Competency Only - No Certification Period)</option>
              {certRules.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-color-border-subtle flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-sm font-semibold rounded-radius-md border border-color-secondary text-color-secondary hover:bg-color-secondary-bg transition-default"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow hover:bg-color-primary-hover transition-default font-bold"
            >
              {editingMapping ? "Save Changes" : "Save Mapping"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
