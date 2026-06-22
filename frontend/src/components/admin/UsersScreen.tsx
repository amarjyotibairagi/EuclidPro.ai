"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  Edit2,
  Filter,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Upload,
  UserCheck,
  Users,
  X,
  Eye,
  Award,
  FileText,
  BookOpen,
  CheckCircle2,
  Info
} from "lucide-react";
import { UserRecord, Team, JobRole, Site, WorkArea } from "../../data/admin";
import { AssignedTraining } from "../../data/learner";
import { UserComplianceRecord, Competency } from "../../data/compliance";
import { IssuedCertificate } from "../../data/certificates";
import { ScheduledAssessment } from "../../data/assessments";
import AdminTable, { TableHeader } from "./AdminTable";
import CsvImportWizard from "./CsvImportWizard";
import AdminDrawer from "./AdminDrawer";

interface UsersScreenProps {
  users: UserRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  workAreas: WorkArea[];
  onAddUser: (user: UserRecord) => void;
  onEditUser: (user: UserRecord) => void;
  onDeactivateUser: (id: string) => void;
  onActivateUser: (id: string) => void;
  onImportUsers: (newUsers: UserRecord[]) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  canCreateUsers?: boolean;
  scopeLabel?: string;

  assignedTraining?: AssignedTraining[];
  complianceRecords?: UserComplianceRecord[];
  issuedCertificates?: IssuedCertificate[];
  scheduledAssessments?: ScheduledAssessment[];
  competencies?: Competency[];
}

type SortKey = keyof UserRecord;
type AddModalMode = "form" | "csv";

const roleOptions: Array<{ value: UserRecord["role"]; label: string }> = [
  { value: "TENANT_ADMIN", label: "Tenant Admin" },
  { value: "AUTHOR", label: "Author" },
  { value: "ASSESSOR_MANAGER", label: "Reviewer / Manager" },
  { value: "LEARNER", label: "Learner" }
];

const filterSelectClass =
  "h-10 rounded-radius-md border border-color-border-default bg-bg-white px-3 text-xs font-semibold text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-teal";

const inputClass =
  "h-10 rounded-radius-md border border-color-border-default bg-color-bg-input px-3.5 text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-teal";

export default function UsersScreen({
  users,
  teams,
  jobRoles,
  sites,
  workAreas,
  onAddUser,
  onEditUser,
  onDeactivateUser,
  onActivateUser,
  onImportUsers,
  showToast,
  canCreateUsers = true,
  scopeLabel = "Tenant-wide user directory",
  assignedTraining = [],
  complianceRecords = [],
  issuedCertificates = [],
  scheduledAssessments = [],
  competencies = []
}: UsersScreenProps) {
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [siteFilter, setSiteFilter] = useState("ALL");
  const [workAreaFilter, setWorkAreaFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [jobRoleFilter, setJobRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AddModalMode>("form");
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    role: "LEARNER" as UserRecord["role"],
    siteId: "",
    workAreaId: "",
    teamId: "",
    jobRoleId: ""
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const siteById = useMemo(() => new Map(sites.map((site) => [site.id, site])), [sites]);
  const workAreaById = useMemo(() => new Map(workAreas.map((area) => [area.id, area])), [workAreas]);
  const teamById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);
  const jobRoleById = useMemo(() => new Map(jobRoles.map((role) => [role.id, role])), [jobRoles]);

  const handleSort = (key: string) => {
    const typedKey = key as SortKey;
    if (sortKey === typedKey) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(typedKey);
      setSortOrder("asc");
    }
  };

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users
      .filter((user) => {
        const searchable = [
          user.id,
          user.name,
          user.email,
          user.role,
          user.status,
          siteById.get(user.siteId)?.name,
          workAreaById.get(user.workAreaId)?.name,
          teamById.get(user.teamId)?.name,
          jobRoleById.get(user.jobRoleId)?.title
        ];

        const matchesSearch = !query || searchable.some((value) => value?.toLowerCase().includes(query));
        const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
        const matchesSite = siteFilter === "ALL" || user.siteId === siteFilter;
        const matchesWorkArea = workAreaFilter === "ALL" || user.workAreaId === workAreaFilter;
        const matchesTeam = teamFilter === "ALL" || user.teamId === teamFilter;
        const matchesJobRole = jobRoleFilter === "ALL" || user.jobRoleId === jobRoleFilter;
        const matchesStatus = statusFilter === "ALL" || user.status === statusFilter;

        return (
          matchesSearch &&
          matchesRole &&
          matchesSite &&
          matchesWorkArea &&
          matchesTeam &&
          matchesJobRole &&
          matchesStatus
        );
      })
      .sort((a, b) => {
        const valueA = String(a[sortKey] || "");
        const valueB = String(b[sortKey] || "");
        return sortOrder === "asc" ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      });
  }, [
    jobRoleById,
    jobRoleFilter,
    roleFilter,
    searchQuery,
    siteById,
    siteFilter,
    sortKey,
    sortOrder,
    statusFilter,
    teamById,
    teamFilter,
    users,
    workAreaById,
    workAreaFilter
  ]);

  const activeFilterCount = [
    roleFilter,
    siteFilter,
    workAreaFilter,
    teamFilter,
    jobRoleFilter,
    statusFilter
  ].filter((value) => value !== "ALL").length + (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery("");
    setRoleFilter("ALL");
    setSiteFilter("ALL");
    setWorkAreaFilter("ALL");
    setTeamFilter("ALL");
    setJobRoleFilter("ALL");
    setStatusFilter("ALL");
    setSortKey("id");
    setSortOrder("asc");
  };

  const headers: TableHeader[] = [
    { key: "id", label: "Employee ID", sortable: true },
    { key: "name", label: "Full Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "role", label: "Role", sortable: true },
    { key: "siteId", label: "Site", sortable: true },
    { key: "teamId", label: "Team", sortable: true },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false }
  ];

  const openAddModal = () => {
    setEditingUser(null);
    setModalMode("form");
    setFormData({
      id: "",
      name: "",
      email: "",
      role: "LEARNER",
      siteId: sites[0]?.id || "",
      workAreaId: workAreas[0]?.id || "",
      teamId: teams[0]?.id || "",
      jobRoleId: jobRoles[0]?.id || ""
    });
    setFormErrors({});
    setIsUserModalOpen(true);
  };

  const openEditModal = (user: UserRecord) => {
    setEditingUser(user);
    setModalMode("form");
    setFormData({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      siteId: user.siteId,
      workAreaId: user.workAreaId,
      teamId: user.teamId,
      jobRoleId: user.jobRoleId
    });
    setFormErrors({});
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    setIsUserModalOpen(false);
    setEditingUser(null);
    setModalMode("form");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.id.trim()) {
      errors.id = "Employee ID is required";
    } else if (!editingUser && users.some((user) => user.id.toLowerCase() === formData.id.toLowerCase())) {
      errors.id = "An account with this Employee ID already exists";
    }

    if (!formData.name.trim()) {
      errors.name = "Full name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email address is invalid";
    }

    if (!formData.siteId) errors.siteId = "Primary site is required";
    if (!formData.workAreaId) errors.workAreaId = "Work area is required";
    if (!formData.teamId) errors.teamId = "Team is required";
    if (!formData.jobRoleId) errors.jobRoleId = "Job role is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast("error", "Please correct the form errors before saving.");
      return;
    }

    if (editingUser) {
      onEditUser({
        ...editingUser,
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
        siteId: formData.siteId,
        workAreaId: formData.workAreaId,
        teamId: formData.teamId,
        jobRoleId: formData.jobRoleId
      });
      showToast("success", `User profile updated for ${formData.name.trim()}`);
    } else {
      onAddUser({
        id: formData.id.trim(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
        status: "Pending",
        siteId: formData.siteId,
        workAreaId: formData.workAreaId,
        teamId: formData.teamId,
        jobRoleId: formData.jobRoleId,
        dateCreated: new Date().toISOString().split("T")[0]
      });
      showToast("success", `New user created: ${formData.name.trim()}`);
    }

    closeUserModal();
  };

  const handleDeactivateToggle = (user: UserRecord) => {
    if (user.status === "Deactivated") {
      onActivateUser(user.id);
      showToast("success", `Account activated for ${user.name}`);
    } else {
      onDeactivateUser(user.id);
      showToast("warning", `Account deactivated for ${user.name}`);
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "TENANT_ADMIN":
        return "Tenant Admin";
      case "AUTHOR":
        return "Author";
      case "ASSESSOR_MANAGER":
        return "Reviewer / Manager";
      case "LEARNER":
        return "Learner";
      default:
        return role;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-teal">
            <Users size={15} />
            Existing Users
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-brand-navy">User Directory</h2>
          <p className="mt-1 text-sm text-text-muted">
            {scopeLabel}. Showing {filteredUsers.length} of {users.length} user records.
          </p>
        </div>

        {canCreateUsers && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-radius-md bg-brand-gold px-4 text-sm font-bold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default"
          >
            <Plus size={18} />
            Add User
          </button>
        )}
      </div>

      <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-brand-teal" />
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Filter & Sort
            </span>
            {activeFilterCount > 0 && (
              <span className="rounded-radius-full bg-color-info-bg px-2 py-0.5 text-[10px] font-bold text-brand-navy">
                {activeFilterCount} active
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-radius-md border border-color-border-subtle px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-bg-subtle hover:text-brand-navy transition-default"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="relative md:col-span-2">
            <span className="sr-only">Search users</span>
            <Search size={16} className="absolute left-3 top-3 text-text-muted" />
            <input
              type="text"
              id="search-users-input"
              name="search-users"
              placeholder="Search ID, name, email, role, site, team..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-10 w-full rounded-radius-md border border-color-border-default bg-bg-white pl-9 pr-4 text-sm text-brand-navy placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-teal"
            />
          </label>

          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Roles</option>
            {roleOptions.map((role) => (
              <option key={role.value} value={role.value}>{role.label}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Deactivated">Deactivated</option>
          </select>

          <select value={siteFilter} onChange={(event) => setSiteFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Sites</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>{site.name}</option>
            ))}
          </select>

          <select value={workAreaFilter} onChange={(event) => setWorkAreaFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Work Areas</option>
            {workAreas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>

          <select value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Teams</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>{team.name}</option>
            ))}
          </select>

          <select value={jobRoleFilter} onChange={(event) => setJobRoleFilter(event.target.value)} className={filterSelectClass}>
            <option value="ALL">All Job Roles</option>
            {jobRoles.map((role) => (
              <option key={role.id} value={role.id}>{role.title}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)} className={`${filterSelectClass} min-w-0 flex-1`}>
              <option value="id">Sort: Employee ID</option>
              <option value="name">Sort: Name</option>
              <option value="email">Sort: Email</option>
              <option value="role">Sort: Role</option>
              <option value="siteId">Sort: Site</option>
              <option value="teamId">Sort: Team</option>
              <option value="jobRoleId">Sort: Job Role</option>
              <option value="status">Sort: Status</option>
              <option value="dateCreated">Sort: Date Created</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((order) => (order === "asc" ? "desc" : "asc"))}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-radius-md border border-color-border-default bg-bg-white text-text-secondary hover:bg-bg-subtle hover:text-brand-navy transition-default"
              aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
              title={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
            >
              {sortOrder === "asc" ? <ArrowDownAZ size={17} /> : <ArrowUpAZ size={17} />}
            </button>
          </div>
        </div>
      </div>

      <AdminTable<UserRecord>
        headers={headers}
        data={filteredUsers}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyMessage="No matching existing users found."
        renderRow={(user, idx) => {
          const userSite = siteById.get(user.siteId)?.name || "Unknown Site";
          const userTeam = teamById.get(user.teamId)?.name || "Unassigned";

          return (
            <tr key={user.id} className={`${idx % 2 === 1 ? "bg-bg-surface" : "bg-bg-white"} hover:bg-bg-subtle transition-default`}>
              <td className="p-4 font-mono text-xs font-bold text-brand-navy">{user.id}</td>
              <td className="p-4">
                <p className="font-semibold text-brand-navy">{user.name}</p>
                <p className="text-[10px] text-text-muted">{jobRoleById.get(user.jobRoleId)?.title || "No job role"}</p>
              </td>
              <td className="p-4 text-xs text-text-muted">{user.email}</td>
              <td className="p-4">
                <span className="inline-block rounded-radius-sm bg-color-info-bg px-2 py-0.5 text-[10px] font-bold text-brand-navy">
                  {getRoleLabel(user.role)}
                </span>
              </td>
              <td className="p-4 text-xs font-medium text-text-secondary">{userSite}</td>
              <td className="p-4 text-xs font-medium text-text-secondary">{userTeam}</td>
              <td className="p-4">
                <span
                  className={`inline-flex items-center gap-1 rounded-radius-full px-2.5 py-0.5 text-[10px] font-bold ${
                    user.status === "Active"
                      ? "bg-color-success-bg text-color-success"
                      : user.status === "Pending"
                      ? "bg-color-warning-bg text-brand-gold"
                      : "bg-color-danger-bg text-color-danger"
                  }`}
                >
                  {user.status}
                </span>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(user);
                      setIsDetailDrawerOpen(true);
                    }}
                    className="rounded-radius-full p-1.5 text-text-secondary hover:bg-bg-subtle hover:text-brand-navy transition-default"
                    title="View user details"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(user)}
                    className="rounded-radius-full p-1.5 text-text-secondary hover:bg-bg-subtle hover:text-brand-navy transition-default"
                    title="Edit user profile"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeactivateToggle(user)}
                    className={`rounded-radius-full p-1.5 hover:bg-bg-subtle transition-default ${
                      user.status === "Deactivated"
                        ? "text-color-success hover:text-color-success-hover"
                        : "text-color-danger hover:text-color-danger-hover"
                    }`}
                    title={user.status === "Deactivated" ? "Activate user account" : "Deactivate user account"}
                  >
                    {user.status === "Deactivated" ? <UserCheck size={15} /> : <ShieldAlert size={15} />}
                  </button>
                </div>
              </td>
            </tr>
          );
        }}
      />

      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand-navy/35 px-4 py-6 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="w-full max-w-4xl rounded-radius-md border border-color-border-subtle bg-bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-color-border-subtle bg-bg-surface px-5 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-brand-navy">
                  {editingUser ? `Edit ${editingUser.name}` : "Add User"}
                </h3>
                <p className="mt-1 text-xs text-text-muted">
                  {editingUser ? "Update the selected user profile." : "Create a user manually or import records from CSV."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeUserModal}
                className="rounded-radius-full p-1.5 text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-default"
                aria-label="Close user dialog"
              >
                <X size={20} />
              </button>
            </div>

            {!editingUser && (
              <div className="flex flex-wrap items-center gap-2 border-b border-color-border-subtle px-5 py-3">
                <button
                  type="button"
                  onClick={() => setModalMode("form")}
                  className={`inline-flex items-center gap-2 rounded-radius-md px-3 py-2 text-xs font-bold transition-default ${
                    modalMode === "form"
                      ? "bg-brand-gold text-brand-navy shadow-sm"
                      : "border border-color-border-subtle bg-bg-white text-text-secondary hover:bg-bg-subtle"
                  }`}
                >
                  <Plus size={14} />
                  Manual Entry
                </button>
                <button
                  type="button"
                  onClick={() => setModalMode("csv")}
                  className={`inline-flex items-center gap-2 rounded-radius-md px-3 py-2 text-xs font-bold transition-default ${
                    modalMode === "csv"
                      ? "bg-brand-gold text-brand-navy shadow-sm"
                      : "border border-color-border-subtle bg-bg-white text-text-secondary hover:bg-bg-subtle"
                  }`}
                >
                  <Upload size={14} />
                  CSV Import
                </button>
              </div>
            )}

            <div className="max-h-[75vh] overflow-y-auto px-5 py-5">
              {modalMode === "csv" && !editingUser ? (
                <CsvImportWizard
                  onImportUsers={onImportUsers}
                  sites={sites}
                  workAreas={workAreas}
                  teams={teams}
                  showToast={showToast}
                  onRedirectToUsers={closeUserModal}
                />
              ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">
                      Employee ID <span className="text-color-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="user-emp-id-input"
                      name="user-emp-id"
                      required
                      disabled={!!editingUser}
                      placeholder="e.g. EMP-101"
                      value={formData.id}
                      onChange={(event) => setFormData({ ...formData, id: event.target.value })}
                      className={`${inputClass} w-full ${formErrors.id ? "border-color-danger focus:ring-color-danger" : ""}`}
                    />
                    {formErrors.id && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.id}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">
                      Full Name <span className="text-color-danger">*</span>
                    </label>
                    <input
                      type="text"
                      id="user-full-name-input"
                      name="user-full-name"
                      required
                      placeholder="e.g. Trainee 001"
                      value={formData.name}
                      onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                      className={`${inputClass} w-full ${formErrors.name ? "border-color-danger focus:ring-color-danger" : ""}`}
                    />
                    {formErrors.name && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.name}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">
                      Email Address <span className="text-color-danger">*</span>
                    </label>
                    <input
                      type="email"
                      id="user-email-input"
                      name="user-email"
                      required
                      placeholder="e.g. j.doe@euclidpro.local"
                      value={formData.email}
                      onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                      className={`${inputClass} w-full ${formErrors.email ? "border-color-danger focus:ring-color-danger" : ""}`}
                    />
                    {formErrors.email && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.email}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">
                      User Role <span className="text-color-danger">*</span>
                    </label>
                    <select
                      id="user-role-select"
                      name="user-role"
                      value={formData.role}
                      onChange={(event) => setFormData({ ...formData, role: event.target.value as UserRecord["role"] })}
                      className={`${inputClass} w-full cursor-pointer`}
                    >
                      {roleOptions.map((role) => (
                        <option key={role.value} value={role.value}>{role.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">Primary Site</label>
                    <select
                      id="user-site-select"
                      name="user-site"
                      value={formData.siteId}
                      onChange={(event) => setFormData({ ...formData, siteId: event.target.value })}
                      className={`${inputClass} w-full cursor-pointer ${formErrors.siteId ? "border-color-danger focus:ring-color-danger" : ""}`}
                    >
                      {sites.map((site) => (
                        <option key={site.id} value={site.id}>{site.name}</option>
                      ))}
                    </select>
                    {formErrors.siteId && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.siteId}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">Work Area</label>
                    <select
                      id="user-work-area-select"
                      name="user-work-area"
                      value={formData.workAreaId}
                      onChange={(event) => setFormData({ ...formData, workAreaId: event.target.value })}
                      className={`${inputClass} w-full cursor-pointer ${formErrors.workAreaId ? "border-color-danger focus:ring-color-danger" : ""}`}
                    >
                      {workAreas.map((area) => (
                        <option key={area.id} value={area.id}>{area.name}</option>
                      ))}
                    </select>
                    {formErrors.workAreaId && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.workAreaId}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">Team</label>
                    <select
                      id="user-team-select"
                      name="user-team"
                      value={formData.teamId}
                      onChange={(event) => setFormData({ ...formData, teamId: event.target.value })}
                      className={`${inputClass} w-full cursor-pointer ${formErrors.teamId ? "border-color-danger focus:ring-color-danger" : ""}`}
                    >
                      {teams.map((team) => (
                        <option key={team.id} value={team.id}>{team.name}</option>
                      ))}
                    </select>
                    {formErrors.teamId && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.teamId}</span>}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-text-primary">Job Role</label>
                    <select
                      id="user-job-role-select"
                      name="user-job-role"
                      value={formData.jobRoleId}
                      onChange={(event) => setFormData({ ...formData, jobRoleId: event.target.value })}
                      className={`${inputClass} w-full cursor-pointer ${formErrors.jobRoleId ? "border-color-danger focus:ring-color-danger" : ""}`}
                    >
                      {jobRoles.map((role) => (
                        <option key={role.id} value={role.id}>{role.title}</option>
                      ))}
                    </select>
                    {formErrors.jobRoleId && <span className="mt-1 block text-[10px] text-color-danger">{formErrors.jobRoleId}</span>}
                  </div>

                  <div className="mt-2 flex items-center justify-end gap-3 border-t border-color-border-subtle pt-4 md:col-span-2">
                    <button
                      type="button"
                      onClick={closeUserModal}
                      className="rounded-radius-md border border-color-secondary px-4 py-2 text-sm font-semibold text-color-secondary hover:bg-color-secondary-bg transition-default"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-radius-md bg-brand-gold px-4 py-2 text-sm font-bold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default"
                    >
                      {editingUser ? "Save User" : "Create User"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      <AdminDrawer
        isOpen={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedUser(null);
        }}
        title="User Profile & History"
      >
        {selectedUser && (
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex items-center gap-3 pb-4 border-b border-color-border-subtle">
              <div className="flex h-12 w-12 items-center justify-center rounded-radius-full bg-brand-navy text-brand-gold font-bold text-lg shrink-0">
                {selectedUser.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-brand-navy leading-tight">{selectedUser.name}</h3>
                <p className="text-xs font-mono text-text-muted mt-0.5">{selectedUser.id}</p>
                <span
                  className={`inline-block mt-1 rounded-radius-full px-2 py-0.5 text-[9px] font-bold ${
                    selectedUser.status === "Active"
                      ? "bg-color-success-bg text-color-success"
                      : selectedUser.status === "Pending"
                      ? "bg-color-warning-bg text-brand-gold"
                      : "bg-color-danger-bg text-color-danger"
                  }`}
                >
                  {selectedUser.status}
                </span>
              </div>
            </div>

            {/* Profile fields */}
            <div className="bg-bg-surface p-4 rounded-radius-md space-y-3 border border-color-border-subtle">
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                <Info size={14} /> Profile Information
              </h4>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                <div>
                  <span className="text-text-muted block mb-0.5">Email Address</span>
                  <span className="font-medium text-brand-navy break-all">{selectedUser.email}</span>
                </div>
                <div>
                  <span className="text-text-muted block mb-0.5">System Role</span>
                  <span className="font-medium text-brand-navy">{getRoleLabel(selectedUser.role)}</span>
                </div>
                <div>
                  <span className="text-text-muted block mb-0.5">Job Title</span>
                  <span className="font-medium text-brand-navy">
                    {jobRoleById.get(selectedUser.jobRoleId)?.title || "Not Assigned"}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted block mb-0.5">Team</span>
                  <span className="font-medium text-brand-navy">
                    {teamById.get(selectedUser.teamId)?.name || "Not Assigned"}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted block mb-0.5">Primary Site</span>
                  <span className="font-medium text-brand-navy">
                    {siteById.get(selectedUser.siteId)?.name || "Not Assigned"}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted block mb-0.5">Work Area</span>
                  <span className="font-medium text-brand-navy">
                    {workAreaById.get(selectedUser.workAreaId)?.name || "Not Assigned"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-text-muted block mb-0.5">Joined Date</span>
                  <span className="font-medium text-brand-navy">{selectedUser.dateCreated}</span>
                </div>
              </div>
            </div>

            {/* Assigned & Completed Courses */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                <BookOpen size={14} /> Course Training Summary
              </h4>
              
              {(() => {
                const userAssigned = (assignedTraining || []).filter(t => t.learnerId === selectedUser.id);
                if (userAssigned.length === 0) {
                  return (
                    <div className="text-xs text-text-muted italic bg-bg-surface p-3 rounded border border-dashed border-color-border-subtle">
                      No courses assigned.
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {userAssigned.map((trn) => (
                      <div key={trn.id} className="p-3 bg-bg-white border border-color-border-subtle rounded-radius-sm text-xs">
                        <div className="flex justify-between items-start gap-2">
                          <span className="font-semibold text-brand-navy">{trn.moduleTitle}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                              trn.status === "Completed"
                                ? "bg-color-success-bg text-color-success"
                                : trn.status === "In Progress"
                                ? "bg-color-warning-bg text-brand-gold"
                                : "bg-bg-subtle text-text-secondary"
                            }`}
                          >
                            {trn.status}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 flex-1 bg-bg-surface rounded-full overflow-hidden">
                            <div className="h-full bg-brand-teal" style={{ width: `${trn.progressPercentage}%` }} />
                          </div>
                          <span className="text-[10px] text-text-muted shrink-0 font-medium">{trn.progressPercentage}%</span>
                        </div>
                        <div className="mt-1 text-[10px] text-text-muted">Due: {trn.dueDate}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Competency Status */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Competency Compliance
              </h4>
              
              {(() => {
                const userCompliance = (complianceRecords || []).filter(c => c.userId === selectedUser.id);
                if (userCompliance.length === 0) {
                  return (
                    <div className="text-xs text-text-muted italic bg-bg-surface p-3 rounded border border-dashed border-color-border-subtle">
                      No competency status records found.
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {userCompliance.map((rec) => {
                      const comp = (competencies || []).find(c => c.id === rec.competencyId);
                      return (
                        <div key={rec.id} className="flex justify-between items-center p-2.5 bg-bg-white border border-color-border-subtle rounded-radius-sm text-xs">
                          <div>
                            <span className="font-semibold text-brand-navy block">{comp?.name || "Unknown Competency"}</span>
                            <span className="text-[10px] text-text-muted">{comp?.code || rec.competencyId}</span>
                            {rec.completionDate && (
                              <span className="text-[10px] text-text-muted block">Completed: {rec.completionDate}</span>
                            )}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              rec.status === "COMPLIANT"
                                ? "bg-color-success-bg text-color-success"
                                : rec.status === "LAPSING"
                                ? "bg-color-warning-bg text-brand-gold"
                                : rec.status === "LAPSED"
                                ? "bg-color-danger-bg text-color-danger"
                                : "bg-bg-subtle text-text-secondary"
                            }`}
                          >
                            {rec.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Assessment History */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                <FileText size={14} /> Assessment History
              </h4>
              
              {(() => {
                const userAssessments = (scheduledAssessments || []).filter(a => a.learnerId === selectedUser.id);
                if (userAssessments.length === 0) {
                  return (
                    <div className="text-xs text-text-muted italic bg-bg-surface p-3 rounded border border-dashed border-color-border-subtle">
                      No assessment history found.
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {userAssessments.map((asm) => {
                      const reviewer = users.find(u => u.id === asm.reviewerId);
                      return (
                        <div key={asm.id} className="p-3 bg-bg-white border border-color-border-subtle rounded-radius-sm text-xs">
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-semibold text-brand-navy leading-tight">
                              {asm.templateId === "temp-1"
                                ? "Workplace Safety & Hazard Control"
                                : asm.templateId === "temp-2"
                                ? "Equipment & Technical Diagnostics"
                                : asm.templateId === "temp-3"
                                ? "Regulatory Policy & Audit Readiness"
                                : "General Assessment"}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                                asm.status === "Completed"
                                  ? "bg-color-success-bg text-color-success"
                                  : asm.status === "Overdue"
                                  ? "bg-color-danger-bg text-color-danger"
                                  : "bg-color-warning-bg text-brand-gold"
                              }`}
                            >
                              {asm.status}
                            </span>
                          </div>
                          <div className="mt-1.5 space-y-1 text-text-secondary text-[11px]">
                            <div>Scheduled Date: {asm.scheduledDate}</div>
                            {asm.completedDate && <div>Completed Date: {asm.completedDate}</div>}
                            {asm.score !== undefined && (
                              <div className="font-medium">
                                Score: <span className="font-bold text-brand-navy">{asm.score}</span>
                              </div>
                            )}
                            {reviewer && <div>Reviewer: {reviewer.name}</div>}
                            {asm.comments && (
                              <div className="mt-1 bg-bg-surface p-1.5 rounded text-[10px] text-text-muted italic border-l-2 border-brand-teal">
                                &quot;{asm.comments}&quot;
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Certificate History */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-brand-teal flex items-center gap-1.5">
                <Award size={14} /> Certificate History
              </h4>
              
              {(() => {
                const userCertificates = (issuedCertificates || []).filter(c => c.learnerId === selectedUser.id);
                if (userCertificates.length === 0) {
                  return (
                    <div className="text-xs text-text-muted italic bg-bg-surface p-3 rounded border border-dashed border-color-border-subtle">
                      No issued certificates found.
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {userCertificates.map((cert) => (
                      <div key={cert.id} className="p-3 bg-bg-white border border-color-border-subtle rounded-radius-sm text-xs">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="font-semibold text-brand-navy block leading-tight">{cert.competencyName}</span>
                            <span className="text-[10px] font-mono text-text-muted mt-0.5">{cert.verificationCode}</span>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                              cert.status === "Active"
                                ? "bg-color-success-bg text-color-success"
                                : cert.status === "Expiring"
                                ? "bg-color-warning-bg text-brand-gold"
                                : "bg-color-danger-bg text-color-danger"
                            }`}
                          >
                            {cert.status}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-text-secondary">
                          <div>Issued: {cert.issueDate}</div>
                          <div>Expires: {cert.expiryDate}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

          </div>
        )}
      </AdminDrawer>
    </div>
  );
}
