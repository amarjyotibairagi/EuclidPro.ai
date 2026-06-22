"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Check } from "lucide-react";
import { Competency, CertificationRule, CompetencyMapping } from "../../data/compliance";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import AdminDrawer from "../admin/AdminDrawer";

interface CertificationRulesScreenProps {
  certRules: CertificationRule[];
  competencies: Competency[];
  mappings: CompetencyMapping[];
  onAddRule: (rule: CertificationRule) => void;
  onEditRule: (rule: CertificationRule) => void;
  onDeleteRule: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CertificationRulesScreen({
  certRules,
  competencies,
  mappings,
  onAddRule,
  onEditRule,
  onDeleteRule,
  showToast
}: CertificationRulesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Drawer Form state
  const [isOpen, setIsOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<CertificationRule | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    validityPeriodDays: 365,
    recertCadenceDays: 30,
    preExpiryRemindersStr: "30, 15, 7",
    selectedCompetencyIds: [] as string[]
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const filteredRules = certRules
    .filter((r) => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const valA = a[sortKey as keyof CertificationRule] || "";
      const valB = b[sortKey as keyof CertificationRule] || "";
      if (typeof valA === "string" && typeof valB === "string") {
        return sortOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "name", label: "Rule Name", sortable: true },
    { key: "validityPeriodDays", label: "Validity Period", sortable: true },
    { key: "recertCadenceDays", label: "Renewal Window", sortable: true },
    { key: "competencies", label: "Required Competencies", sortable: false },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const handleOpenAdd = () => {
    setEditingRule(null);
    setFormData({
      id: "",
      name: "",
      validityPeriodDays: 365,
      recertCadenceDays: 30,
      preExpiryRemindersStr: "30, 15, 7",
      selectedCompetencyIds: []
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const handleOpenEdit = (rule: CertificationRule) => {
    setEditingRule(rule);
    setFormData({
      id: rule.id,
      name: rule.name,
      validityPeriodDays: rule.validityPeriodDays,
      recertCadenceDays: rule.recertCadenceDays,
      preExpiryRemindersStr: rule.preExpiryReminderDays.join(", "),
      selectedCompetencyIds: rule.requiredCompetencyIds
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const getMappingTargetLabel = (type: CompetencyMapping["targetType"]) => {
    if (type === "jobRole") return "Job Role";
    if (type === "site") return "Site";
    return "Team";
  };

  const handleDelete = (rule: CertificationRule) => {
    // Check referential integrity: is rule referenced in mappings?
    const referencedMappings = mappings.filter((m) => m.certificationRuleId === rule.id);

    if (referencedMappings.length > 0) {
      showToast(
        "error",
        `Cannot delete certification rule: It is currently mapped to ${getMappingTargetLabel(referencedMappings[0].targetType)} ID "${referencedMappings[0].targetId}".`
      );
      return;
    }

    if (confirm(`Are you sure you want to delete the rule "${rule.name}"?`)) {
      onDeleteRule(rule.id);
      showToast("success", `Certification rule "${rule.name}" deleted.`);
    }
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

    if (!formData.name.trim()) {
      errors.name = "Rule name is required";
    }

    if (formData.validityPeriodDays <= 0) {
      errors.validityPeriodDays = "Validity period must be greater than zero";
    }

    if (formData.recertCadenceDays <= 0) {
      errors.recertCadenceDays = "Renewal window must be greater than zero";
    }

    if (formData.selectedCompetencyIds.length === 0) {
      errors.competencies = "Please select at least one required competency";
    }

    // Parse reminder days
    const reminderDays = formData.preExpiryRemindersStr
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);

    if (reminderDays.length === 0) {
      errors.reminders = "Please specify at least one valid reminder day interval (e.g. 30)";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("error", "Please correct the errors before saving.");
      return;
    }

    if (editingRule) {
      onEditRule({
        ...editingRule,
        name: formData.name.trim(),
        validityPeriodDays: formData.validityPeriodDays,
        recertCadenceDays: formData.recertCadenceDays,
        preExpiryReminderDays: reminderDays,
        requiredCompetencyIds: formData.selectedCompetencyIds
      });
      showToast("success", `Rule "${formData.name.trim()}" updated.`);
    } else {
      const generatedId = `rule-${Date.now()}`;
      onAddRule({
        id: generatedId,
        name: formData.name.trim(),
        validityPeriodDays: formData.validityPeriodDays,
        recertCadenceDays: formData.recertCadenceDays,
        preExpiryReminderDays: reminderDays,
        requiredCompetencyIds: formData.selectedCompetencyIds
      });
      showToast("success", `Rule "${formData.name.trim()}" created.`);
    }

    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Search and Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search certification rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-bg-white border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
          />
          <Search size={16} className="absolute left-3 top-3 text-text-muted" />
        </div>

        <button
          onClick={handleOpenAdd}
          className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold text-sm transition-default flex items-center justify-center gap-2 shrink-0 self-end sm:self-auto"
        >
          <Plus size={18} />
          Create Certification Rule
        </button>
      </div>

      {/* Rules Table */}
      <AdminTable<CertificationRule>
        headers={headers}
        data={filteredRules}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyMessage="No certification rules defined."
        renderRow={(rule, idx) => {
          const ruleCompetencyNames = rule.requiredCompetencyIds
            .map((id) => {
              const comp = competencies.find((c) => c.id === id);
              return comp ? `${comp.code} (${comp.name})` : `Unknown (${id})`;
            })
            .join(", ");

          return (
            <tr
              key={rule.id}
              className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}
            >
              <td className="p-4 font-semibold text-brand-navy text-sm">{rule.name}</td>
              <td className="p-4 text-xs font-mono text-text-secondary">{rule.validityPeriodDays} Days</td>
              <td className="p-4 text-xs font-mono text-text-secondary">{rule.recertCadenceDays} Days</td>
              <td className="p-4">
                <span className="text-text-muted text-xs line-clamp-2" title={ruleCompetencyNames}>
                  {ruleCompetencyNames || "None Selected"}
                </span>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(rule)}
                    className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default"
                    title="Edit Rule"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(rule)}
                    className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default"
                    title="Delete Rule"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          );
        }}
      />

      {/* Slide Drawer Builder Form */}
      <AdminDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingRule ? `Edit Rule - ${editingRule.name}` : "Create Certification Rule"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Rule Name */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Rule Name / Label <span className="text-color-danger">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. High-Risk Work Authorization"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
            {formErrors.name && <span className="text-[10px] text-color-danger mt-1 block">{formErrors.name}</span>}
          </div>

          {/* Validity Period in Days */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Validity Period (Days) <span className="text-color-danger">*</span>
            </label>
            <input
              type="number"
              required
              min={1}
              value={formData.validityPeriodDays}
              onChange={(e) => setFormData({ ...formData, validityPeriodDays: parseInt(e.target.value, 10) || 0 })}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
            {formErrors.validityPeriodDays && (
              <span className="text-[10px] text-color-danger mt-1 block">{formErrors.validityPeriodDays}</span>
            )}
          </div>

          {/* Renewal / Recert window */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Renewal Window / Recert Cadence (Days) <span className="text-color-danger">*</span>
            </label>
            <input
              type="number"
              required
              min={1}
              value={formData.recertCadenceDays}
              onChange={(e) => setFormData({ ...formData, recertCadenceDays: parseInt(e.target.value, 10) || 0 })}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
            {formErrors.recertCadenceDays && (
              <span className="text-[10px] text-color-danger mt-1 block">{formErrors.recertCadenceDays}</span>
            )}
          </div>

          {/* Pre-expiry reminders */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Pre-expiry Reminders (Days prior, comma separated)
            </label>
            <input
              type="text"
              placeholder="30, 15, 7"
              value={formData.preExpiryRemindersStr}
              onChange={(e) => setFormData({ ...formData, preExpiryRemindersStr: e.target.value })}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
            <span className="text-[10px] text-text-muted mt-1 block">
              Specify the day offsets for warning notifications before expiration.
            </span>
            {formErrors.reminders && (
              <span className="text-[10px] text-color-danger mt-1 block">{formErrors.reminders}</span>
            )}
          </div>

          {/* Required Competencies Checklist */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-2 uppercase tracking-wide">
              Required Competencies <span className="text-color-danger">*</span>
            </label>
            <div className="border border-color-border-default rounded-radius-sm bg-color-bg-input divide-y divide-color-border-subtle max-h-48 overflow-y-auto">
              {competencies.map((comp) => {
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
              {editingRule ? "Save Changes" : "Create Rule"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
