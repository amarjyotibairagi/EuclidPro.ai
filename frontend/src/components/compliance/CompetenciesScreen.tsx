"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search, Filter } from "lucide-react";
import { Competency, CertificationRule, CompetencyMapping } from "../../data/compliance";
import AdminTable, { TableHeader } from "../admin/AdminTable";
import AdminDrawer from "../admin/AdminDrawer";

interface CompetenciesScreenProps {
  competencies: Competency[];
  certRules: CertificationRule[];
  mappings: CompetencyMapping[];
  onAddCompetency: (comp: Competency) => void;
  onEditCompetency: (comp: Competency) => void;
  onDeleteCompetency: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

export default function CompetenciesScreen({
  competencies,
  certRules,
  mappings,
  onAddCompetency,
  onEditCompetency,
  onDeleteCompetency,
  showToast
}: CompetenciesScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [sortKey, setSortKey] = useState("code");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Drawer Form state
  const [isOpen, setIsOpen] = useState(false);
  const [editingComp, setEditingComp] = useState<Competency | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    code: "",
    name: "",
    description: "",
    type: "Safety" as Competency["type"],
    status: "Active" as Competency["status"]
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

  // Filter and Sort logic
  const filtered = competencies
    .filter((c) => {
      const matchSearch =
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = typeFilter === "ALL" || c.type === typeFilter;
      const matchStatus = statusFilter === "ALL" || c.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    })
    .sort((a, b) => {
      const valA = a[sortKey as keyof Competency] || "";
      const valB = b[sortKey as keyof Competency] || "";
      if (typeof valA === "string" && typeof valB === "string") {
        return sortOrder === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return 0;
    });

  const headers: TableHeader[] = [
    { key: "code", label: "Code", sortable: true },
    { key: "name", label: "Name", sortable: true },
    { key: "type", label: "Category", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const handleOpenAdd = () => {
    setEditingComp(null);
    setFormData({
      id: "",
      code: "",
      name: "",
      description: "",
      type: "Safety",
      status: "Active"
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const handleOpenEdit = (comp: Competency) => {
    setEditingComp(comp);
    setFormData({
      id: comp.id,
      code: comp.code,
      name: comp.name,
      description: comp.description,
      type: comp.type,
      status: comp.status
    });
    setFormErrors({});
    setIsOpen(true);
  };

  const getMappingTargetLabel = (type: CompetencyMapping["targetType"]) => {
    if (type === "jobRole") return "Job Role";
    if (type === "site") return "Site";
    return "Team";
  };

  const handleDelete = (comp: Competency) => {
    // Check referential integrity: is competency used in any certification rules?
    const referencedInRules = certRules.filter((r) => r.requiredCompetencyIds.includes(comp.id));
    // Is competency used in any mappings?
    const referencedInMappings = mappings.filter((m) => m.competencyIds.includes(comp.id));

    if (referencedInRules.length > 0) {
      showToast(
        "error",
        `Cannot delete competency: It is referenced by Certification Rule "${referencedInRules[0].name}".`
      );
      return;
    }

    if (referencedInMappings.length > 0) {
      showToast(
        "error",
        `Cannot delete competency: It is mapped to ${getMappingTargetLabel(referencedInMappings[0].targetType)} ID "${referencedInMappings[0].targetId}".`
      );
      return;
    }

    if (confirm(`Are you sure you want to delete competency ${comp.code}?`)) {
      onDeleteCompetency(comp.id);
      showToast("success", `Competency ${comp.code} deleted successfully.`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.code.trim()) {
      errors.code = "Competency code is required";
    } else if (
      !editingComp &&
      competencies.some((c) => c.code.toLowerCase() === formData.code.trim().toLowerCase())
    ) {
      errors.code = "Competency code must be unique";
    }

    if (!formData.name.trim()) {
      errors.name = "Competency name is required";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("error", "Please correct the errors before saving.");
      return;
    }

    if (editingComp) {
      onEditCompetency({
        ...editingComp,
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type,
        status: formData.status
      });
      showToast("success", `Competency ${formData.code.toUpperCase()} updated.`);
    } else {
      const generatedId = `comp-${Date.now()}`;
      onAddCompetency({
        id: generatedId,
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type,
        status: formData.status
      });
      showToast("success", `Competency ${formData.code.toUpperCase()} created.`);
    }

    setIsOpen(false);
  };

  const getTypeBadgeStyles = (type: Competency["type"]) => {
    switch (type) {
      case "Safety":
        return "bg-color-danger-bg text-color-danger border border-color-danger/20";
      case "Core":
        return "bg-color-info-bg text-color-info border border-color-info/20";
      case "Technical":
        return "bg-color-warning-bg text-brand-gold border border-color-warning/20";
      case "Operational":
        return "bg-color-secondary-bg text-color-secondary border border-color-secondary/20";
      default:
        return "bg-color-unknown-bg text-color-unknown";
    }
  };

  const getStatusBadgeStyles = (status: Competency["status"]) => {
    switch (status) {
      case "Active":
        return "bg-color-success-bg text-color-success";
      case "Draft":
        return "bg-color-warning-bg text-brand-gold";
      case "Retired":
        return "bg-color-unknown-bg text-color-unknown";
      default:
        return "bg-color-unknown-bg text-color-unknown";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top filter and actions bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search code, name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-bg-white border border-color-border-default rounded-radius-sm text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal focus:border-brand-teal"
            />
            <Search size={16} className="absolute left-3 top-3 text-text-muted" />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-bg-white border border-color-border-default rounded-radius-sm px-3 h-10">
            <Filter size={14} className="text-text-muted" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs font-semibold text-color-secondary bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Safety">Safety</option>
              <option value="Core">Core</option>
              <option value="Technical">Technical</option>
              <option value="Operational">Operational</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-bg-white border border-color-border-default rounded-radius-sm px-3 h-10">
            <Filter size={14} className="text-text-muted" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold text-color-secondary bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Retired">Retired</option>
            </select>
          </div>
        </div>

        {/* Add button */}
        <button
          onClick={handleOpenAdd}
          className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold text-sm transition-default flex items-center justify-center gap-2 shrink-0 self-end sm:self-auto"
        >
          <Plus size={18} />
          Create Competency
        </button>
      </div>

      {/* Main Table */}
      <AdminTable<Competency>
        headers={headers}
        data={filtered}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyMessage="No competencies found matching current criteria."
        renderRow={(comp, idx) => (
          <tr
            key={comp.id}
            className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}
          >
            <td className="p-4 font-mono font-bold text-brand-navy text-xs">{comp.code}</td>
            <td className="p-4">
              <div className="font-semibold text-brand-navy text-sm">{comp.name}</div>
              <div className="text-text-muted text-xs line-clamp-1 mt-0.5">{comp.description}</div>
            </td>
            <td className="p-4">
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${getTypeBadgeStyles(comp.type)}`}>
                {comp.type}
              </span>
            </td>
            <td className="p-4">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-radius-full text-[10px] font-bold ${getStatusBadgeStyles(comp.status)}`}>
                {comp.status}
              </span>
            </td>
            <td className="p-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(comp)}
                  className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default"
                  title="Edit Competency"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(comp)}
                  className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default"
                  title="Delete Competency"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </td>
          </tr>
        )}
      />

      {/* Slide Drawer Form */}
      <AdminDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingComp ? `Edit Competency - ${editingComp.code}` : "Create Competency"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Competency Code */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Competency Code <span className="text-color-danger">*</span>
            </label>
            <input
              type="text"
              required
              disabled={!!editingComp}
              placeholder="e.g. COMP-SAF-05"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              className={`w-full h-10 px-3.5 bg-color-bg-input border ${
                formErrors.code ? "border-color-danger focus:ring-color-danger" : "border-color-border-default focus:ring-brand-teal"
              } rounded-radius-sm text-sm text-brand-navy uppercase focus:outline-none focus:ring-2`}
            />
            {formErrors.code && <span className="text-[10px] text-color-danger mt-1 block">{formErrors.code}</span>}
          </div>

          {/* Competency Name */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Competency Title <span className="text-color-danger">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Hazardous Work Management"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
            {formErrors.name && <span className="text-[10px] text-color-danger mt-1 block">{formErrors.name}</span>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Detailed Description
            </label>
            <textarea
              rows={3}
              placeholder="Provide context and requirements for this competency..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </div>

          {/* Category Type */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Category Type <span className="text-color-danger">*</span>
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as Competency["type"] })}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="Safety">Safety</option>
              <option value="Core">Core</option>
              <option value="Technical">Technical</option>
              <option value="Operational">Operational</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase tracking-wide">
              Status <span className="text-color-danger">*</span>
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Competency["status"] })}
              className="w-full h-10 px-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Retired">Retired</option>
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
              {editingComp ? "Save Changes" : "Create Competency"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </div>
  );
}
