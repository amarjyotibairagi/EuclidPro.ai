"use client";

import React, { useEffect, useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { Team, JobRole, Site, WorkArea, UserRecord } from "../../data/admin";
import { AssignedTraining } from "../../data/learner";
import { CompetencyMapping } from "../../data/compliance";
import AdminTable from "./AdminTable";

interface MasterDataScreenProps {
  category: "teams" | "jobRoles" | "sites" | "workAreas";
  users: UserRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  workAreas: WorkArea[];
  onAddTeam: (team: Team) => void;
  onEditTeam: (team: Team) => void;
  onDeleteTeam: (id: string) => void;
  onAddJobRole: (jobRole: JobRole) => void;
  onEditJobRole: (jobRole: JobRole) => void;
  onDeleteJobRole: (id: string) => void;
  onAddSite: (site: Site) => void;
  onEditSite: (site: Site) => void;
  onDeleteSite: (id: string) => void;
  onAddWorkArea: (workArea: WorkArea) => void;
  onEditWorkArea: (workArea: WorkArea) => void;
  onDeleteWorkArea: (id: string) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  assignedTraining?: AssignedTraining[];
  mappings?: CompetencyMapping[];
}

interface EditItem {
  id: string;
  name?: string;
  code?: string;
  description?: string;
  title?: string;
  grade?: string;
  address?: string;
  region?: string;
  assignmentType?: string;
}

export default function MasterDataScreen({
  category,
  users,
  teams,
  jobRoles,
  sites,
  workAreas,
  onAddTeam,
  onEditTeam,
  onDeleteTeam,
  onAddJobRole,
  onEditJobRole,
  onDeleteJobRole,
  onAddSite,
  onEditSite,
  onDeleteSite,
  onAddWorkArea,
  onEditWorkArea,
  onDeleteWorkArea,
  showToast,
  assignedTraining = [],
  mappings = []
}: MasterDataScreenProps) {
  // Drawer state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [teamForm, setTeamForm] = useState({ name: "", code: "", description: "" });
  const [jobRoleForm, setJobRoleForm] = useState({ title: "", code: "", grade: "" });
  const [siteForm, setSiteForm] = useState({ name: "", code: "", assignmentType: "PRIMARY_SITE" as const, address: "" });
  const [workAreaForm, setWorkAreaForm] = useState({ name: "", code: "", assignmentType: "WORK_AREA" as const, region: "" });

  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add("overflow-hidden");
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Reset & Open handlers
  const handleOpenAdd = () => {
    setEditingId(null);
    
    if (category === "teams") {
      setTeamForm({ name: "", code: "", description: "" });
    } else if (category === "jobRoles") {
      setJobRoleForm({ title: "", code: "", grade: "" });
    } else if (category === "sites") {
      setSiteForm({ name: "", code: "", assignmentType: "PRIMARY_SITE", address: "" });
    } else if (category === "workAreas") {
      setWorkAreaForm({ name: "", code: "", assignmentType: "WORK_AREA", region: "" });
    }
    setIsOpen(true);
  };

  const handleOpenEdit = (item: EditItem) => {
    setEditingId(item.id);
    
    if (category === "teams") {
      setTeamForm({ name: item.name || "", code: item.code || "", description: item.description || "" });
    } else if (category === "jobRoles") {
      setJobRoleForm({ title: item.title || "", code: item.code || "", grade: item.grade || "" });
    } else if (category === "sites") {
      setSiteForm({ name: item.name || "", code: item.code || "", assignmentType: "PRIMARY_SITE", address: item.address || "" });
    } else if (category === "workAreas") {
      setWorkAreaForm({ name: item.name || "", code: item.code || "", assignmentType: "WORK_AREA", region: item.region || "" });
    }
    setIsOpen(true);
  };

  // Submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (category === "teams") {
      if (editingId) {
        onEditTeam({ id: editingId, ...teamForm });
        showToast("success", `Team "${teamForm.name}" updated successfully.`);
      } else {
        onAddTeam({ id: `t-${Date.now()}`, ...teamForm });
        showToast("success", `Team "${teamForm.name}" created successfully.`);
      }
    } else if (category === "jobRoles") {
      if (editingId) {
        onEditJobRole({ id: editingId, ...jobRoleForm });
        showToast("success", `Job role "${jobRoleForm.title}" updated successfully.`);
      } else {
        onAddJobRole({ id: `jr-${Date.now()}`, ...jobRoleForm });
        showToast("success", `Job role "${jobRoleForm.title}" created successfully.`);
      }
    } else if (category === "sites") {
      if (editingId) {
        onEditSite({ id: editingId, ...siteForm });
        showToast("success", `Site "${siteForm.name}" updated successfully.`);
      } else {
        onAddSite({ id: `site-${Date.now()}`, ...siteForm });
        showToast("success", `Site "${siteForm.name}" created successfully.`);
      }
    } else if (category === "workAreas") {
      if (editingId) {
        onEditWorkArea({ id: editingId, ...workAreaForm });
        showToast("success", `Work area "${workAreaForm.name}" updated successfully.`);
      } else {
        onAddWorkArea({ id: `area-${Date.now()}`, ...workAreaForm });
        showToast("success", `Work area "${workAreaForm.name}" created successfully.`);
      }
    }

    setIsOpen(false);
  };

  // BR-MD-2 Deletion check
  const handleDelete = (id: string, name: string) => {
    let linkedUser: UserRecord | undefined = undefined;

    if (category === "teams") {
      linkedUser = users.find((u) => u.teamId === id && u.status !== "Deactivated");
    } else if (category === "jobRoles") {
      linkedUser = users.find((u) => u.jobRoleId === id && u.status !== "Deactivated");
    } else if (category === "sites") {
      linkedUser = users.find((u) => u.siteId === id && u.status !== "Deactivated");
    } else if (category === "workAreas") {
      linkedUser = users.find((u) => u.workAreaId === id && u.status !== "Deactivated");
    }

    if (linkedUser) {
      showToast(
        "error",
        `Deletion blocked: "${name}" is referenced by active user ${linkedUser.name} (${linkedUser.id}).`
      ); // BR-MD-2
      return;
    }

    if (category === "teams") onDeleteTeam(id);
    else if (category === "jobRoles") onDeleteJobRole(id);
    else if (category === "sites") onDeleteSite(id);
    else if (category === "workAreas") onDeleteWorkArea(id);

    showToast("success", `Successfully deleted "${name}" from master data.`);
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex justify-end">
        <button
          onClick={handleOpenAdd}
          className="h-10 px-4 rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow font-bold text-sm transition-default flex items-center gap-2"
        >
          <Plus size={18} />
          Add Master Record
        </button>
      </div>

      {/* Table list based on Category */}
      {category === "teams" && (
        <AdminTable<Team>
          headers={[
            { key: "code", label: "Team Code", sortable: true },
            { key: "name", label: "Team Name", sortable: true },
            { key: "membersCount", label: "Members", sortable: false },
            { key: "assignedCourses", label: "Assigned Courses", sortable: false },
            { key: "progress", label: "Progress", sortable: false },
            { key: "description", label: "Description", sortable: false },
            { key: "actions", label: "Actions", sortable: false }
          ]}
          data={teams}
          emptyMessage="No team master data records seeded."
          renderRow={(item, idx) => {
            const memberIds = users.filter((u) => u.teamId === item.id && u.status !== "Deactivated").map((u) => u.id);
            const membersCount = memberIds.length;
            const teamAssignments = assignedTraining.filter((t) => memberIds.includes(t.learnerId));
            const uniqueAssignedCoursesCount = new Set(teamAssignments.map((t) => t.moduleId)).size;
            
            const totalProgress = teamAssignments.reduce((acc, t) => acc + t.progressPercentage, 0);
            const avgProgress = teamAssignments.length > 0 ? Math.round(totalProgress / teamAssignments.length) : 0;
            const completedCount = teamAssignments.filter((t) => t.status === "Completed" || t.progressPercentage === 100).length;
            const totalCount = teamAssignments.length;

            return (
              <tr key={item.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}>
                <td className="p-4 font-mono font-bold text-brand-navy">{item.code}</td>
                <td className="p-4 font-semibold text-brand-navy">{item.name}</td>
                <td className="p-4 text-xs font-semibold text-brand-navy">{membersCount} members</td>
                <td className="p-4 text-xs text-text-secondary">{uniqueAssignedCoursesCount} courses</td>
                <td className="p-4 text-xs">
                  <div className="flex items-center gap-2 max-w-[150px]">
                    <div className="h-1.5 flex-1 bg-bg-surface rounded-full overflow-hidden border border-color-border-subtle">
                      <div className="h-full bg-brand-teal" style={{ width: `${avgProgress}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-brand-navy">{avgProgress}%</span>
                  </div>
                  {totalCount > 0 && (
                    <span className="text-[9px] text-text-muted mt-0.5 block">({completedCount}/{totalCount} Completed)</span>
                  )}
                </td>
                <td className="p-4 text-xs text-text-muted">{item.description}</td>
                <td className="p-4 flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(item)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(item.id, item.name)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {category === "jobRoles" && (
        <AdminTable<JobRole>
          headers={[
            { key: "code", label: "Job Role Code", sortable: true },
            { key: "title", label: "Title", sortable: true },
            { key: "grade", label: "Grade Scale", sortable: true },
            { key: "linkedUsers", label: "Linked Users", sortable: false },
            { key: "mandatedComp", label: "Mandated Competencies", sortable: false },
            { key: "actions", label: "Actions", sortable: false }
          ]}
          data={jobRoles}
          emptyMessage="No job role master data records seeded."
          renderRow={(item, idx) => {
            const linkedUsersCount = users.filter((u) => u.jobRoleId === item.id && u.status !== "Deactivated").length;
            const mappedCompIds = mappings.find((m) => m.targetType === "jobRole" && m.targetId === item.id)?.competencyIds || [];
            const mandatedCompCount = mappedCompIds.length;

            return (
              <tr key={item.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}>
                <td className="p-4 font-mono font-bold text-brand-navy">{item.code}</td>
                <td className="p-4 font-semibold text-brand-navy">{item.title}</td>
                <td className="p-4 text-xs text-text-secondary font-medium">{item.grade}</td>
                <td className="p-4 text-xs font-semibold text-brand-navy">{linkedUsersCount} active</td>
                <td className="p-4 text-xs text-text-secondary font-medium">{mandatedCompCount} mapped</td>
                <td className="p-4 flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(item)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(item.id, item.title)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {category === "sites" && (
        <AdminTable<Site>
          headers={[
            { key: "code", label: "Site Code", sortable: true },
            { key: "name", label: "Site Name", sortable: true },
            { key: "assignmentType", label: "Assignment Type", sortable: true },
            { key: "metrics", label: "Linked Assets", sortable: false },
            { key: "address", label: "Physical Address", sortable: false },
            { key: "actions", label: "Actions", sortable: false }
          ]}
          data={sites}
          emptyMessage="No site master data records seeded."
          renderRow={(item, idx) => {
            const siteUsers = users.filter((u) => u.siteId === item.id && u.status !== "Deactivated");
            const linkedUsersCount = siteUsers.length;
            const siteTeamIds = Array.from(new Set(siteUsers.map((u) => u.teamId).filter(Boolean)));
            const linkedTeamsCount = siteTeamIds.length;
            const siteWorkAreaIds = Array.from(new Set(siteUsers.map((u) => u.workAreaId).filter(Boolean)));
            const linkedWorkAreasCount = siteWorkAreaIds.length;

            return (
              <tr key={item.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}>
                <td className="p-4 font-mono font-bold text-brand-navy">{item.code}</td>
                <td className="p-4 font-semibold text-brand-navy">{item.name}</td>
                <td className="p-4"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-color-success-bg text-color-success">Primary Site</span></td>
                <td className="p-4 text-xs font-medium text-brand-navy">
                  Users: <span className="font-bold">{linkedUsersCount}</span> | Teams: <span className="font-bold">{linkedTeamsCount}</span> | Areas: <span className="font-bold">{linkedWorkAreasCount}</span>
                </td>
                <td className="p-4 text-xs text-text-muted">{item.address}</td>
                <td className="p-4 flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(item)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(item.id, item.name)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {category === "workAreas" && (
        <AdminTable<WorkArea>
          headers={[
            { key: "code", label: "Work Area Code", sortable: true },
            { key: "name", label: "Work Area Name", sortable: true },
            { key: "assignmentType", label: "Assignment Type", sortable: true },
            { key: "metrics", label: "Linked Assets", sortable: false },
            { key: "region", label: "Operational Region", sortable: true },
            { key: "actions", label: "Actions", sortable: false }
          ]}
          data={workAreas}
          emptyMessage="No work area master data records seeded."
          renderRow={(item, idx) => {
            const areaUsers = users.filter((u) => u.workAreaId === item.id && u.status !== "Deactivated");
            const linkedUsersCount = areaUsers.length;
            const areaSiteIds = Array.from(new Set(areaUsers.map((u) => u.siteId).filter(Boolean)));
            const linkedSitesCount = areaSiteIds.length;
            const areaTeamIds = Array.from(new Set(areaUsers.map((u) => u.teamId).filter(Boolean)));
            const linkedTeamsCount = areaTeamIds.length;

            return (
              <tr key={item.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}>
                <td className="p-4 font-mono font-bold text-brand-navy">{item.code}</td>
                <td className="p-4 font-semibold text-brand-navy">{item.name}</td>
                <td className="p-4"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-color-info-bg text-brand-navy">Assigned Work Area</span></td>
                <td className="p-4 text-xs font-medium text-brand-navy">
                  Users: <span className="font-bold">{linkedUsersCount}</span> | Sites: <span className="font-bold">{linkedSitesCount}</span> | Teams: <span className="font-bold">{linkedTeamsCount}</span>
                </td>
                <td className="p-4 text-xs text-text-muted">{item.region}</td>
                <td className="p-4 flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(item)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-text-secondary hover:text-brand-navy transition-default">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(item.id, item.name)} className="p-1.5 rounded-radius-full hover:bg-bg-subtle text-color-danger hover:text-color-danger-hover transition-default">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            );
          }}
        />
      )}

      {/* Reusable modal-like side drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="master-data-drawer-title"
        >
          <div
            className="absolute inset-0 bg-brand-navy/30 backdrop-blur-[1px] transition-opacity duration-300"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 end-0 max-w-full flex pl-10 sm:pl-16">
            <div className="w-screen max-w-md bg-bg-white shadow-2xl flex flex-col h-full border-l border-color-border-subtle">
              <div className="px-6 py-5 bg-bg-surface border-b border-color-border-subtle flex items-center justify-between">
                <h2 id="master-data-drawer-title" className="font-display font-bold text-lg text-brand-navy">
                  {editingId ? "Edit Master Record" : "Create Master Record"}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-radius-full p-1.5 text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-default"
                  aria-label="Close panel"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {category === "teams" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Team Name *</label>
                        <input
                          type="text"
                          id="team-name-input"
                          name="team-name"
                          required
                          placeholder="e.g. North Campus Operations"
                          value={teamForm.name}
                          onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Team Code *</label>
                        <input
                          type="text"
                          id="team-code-input"
                          name="team-code"
                          required
                          placeholder="e.g. CDS-01"
                          value={teamForm.code}
                          onChange={(e) => setTeamForm({ ...teamForm, code: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Description</label>
                        <textarea
                          id="team-description-input"
                          name="team-description"
                          placeholder="Enter details about this operations team..."
                          value={teamForm.description}
                          onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                          className="w-full h-24 p-3 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                    </>
                  )}

                  {category === "jobRoles" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Job Role Title *</label>
                        <input
                          type="text"
                          id="job-role-title-input"
                          name="job-role-title"
                          required
                          placeholder="e.g. Senior Compliance Reviewer"
                          value={jobRoleForm.title}
                          onChange={(e) => setJobRoleForm({ ...jobRoleForm, title: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Code *</label>
                        <input
                          type="text"
                          id="job-role-code-input"
                          name="job-role-code"
                          required
                          placeholder="e.g. SDA-G4"
                          value={jobRoleForm.code}
                          onChange={(e) => setJobRoleForm({ ...jobRoleForm, code: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Grade Scale</label>
                        <input
                          type="text"
                          id="job-role-grade-input"
                          name="job-role-grade"
                          placeholder="e.g. Grade 4"
                          value={jobRoleForm.grade}
                          onChange={(e) => setJobRoleForm({ ...jobRoleForm, grade: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                    </>
                  )}

                  {category === "sites" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Site Name *</label>
                        <input
                          type="text"
                          id="site-name-input"
                          name="site-name"
                          required
                          placeholder="e.g. North Campus"
                          value={siteForm.name}
                          onChange={(e) => setSiteForm({ ...siteForm, name: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Site Code *</label>
                        <input
                          type="text"
                          id="site-code-input"
                          name="site-code"
                          required
                          placeholder="e.g. SITE-NTH"
                          value={siteForm.code}
                          onChange={(e) => setSiteForm({ ...siteForm, code: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Assignment Type</label>
                        <input
                          type="text"
                          id="site-type-disabled"
                          name="site-type"
                          disabled
                          value="Primary Site"
                          className="w-full h-10 px-3.5 bg-color-bg-disabled border border-color-border-default rounded-radius-sm text-sm text-brand-navy cursor-not-allowed"
                        />
                        <span className="text-[9px] text-text-muted mt-1 block">Primary sites are used for user assignment and reporting.</span>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Physical Address</label>
                        <input
                          type="text"
                          id="site-address-input"
                          name="site-address"
                          placeholder="Street details..."
                          value={siteForm.address}
                          onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                    </>
                  )}

                  {category === "workAreas" && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Work Area Name *</label>
                        <input
                          type="text"
                          id="work-area-name-input"
                          name="work-area-name"
                          required
                          placeholder="e.g. Production Floor"
                          value={workAreaForm.name}
                          onChange={(e) => setWorkAreaForm({ ...workAreaForm, name: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Work Area Code *</label>
                        <input
                          type="text"
                          id="work-area-code-input"
                          name="work-area-code"
                          required
                          placeholder="e.g. AREA-PRD"
                          value={workAreaForm.code}
                          onChange={(e) => setWorkAreaForm({ ...workAreaForm, code: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Assignment Type</label>
                        <input
                          type="text"
                          id="work-area-type-disabled"
                          name="work-area-type"
                          disabled
                          value="Assigned Work Area"
                          className="w-full h-10 px-3.5 bg-color-bg-disabled border border-color-border-default rounded-radius-sm text-sm text-brand-navy cursor-not-allowed"
                        />
                        <span className="text-[9px] text-text-muted mt-1 block">Work areas support local assignment and access rules.</span>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-primary mb-1.5 uppercase">Operational Region</label>
                        <input
                          type="text"
                          id="work-area-region-input"
                          name="work-area-region"
                          placeholder="e.g. Operational region"
                          value={workAreaForm.region}
                          onChange={(e) => setWorkAreaForm({ ...workAreaForm, region: e.target.value })}
                          className="w-full h-10 px-3.5 bg-color-bg-input border border-color-border-default rounded-radius-sm text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal"
                        />
                      </div>
                    </>
                  )}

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
                      {editingId ? "Save Changes" : "Create Record"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
