"use client";

import React from "react";
import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Layers3,
  Play,
  Search,
  Send,
  UserRoundCheck,
  Users
} from "lucide-react";
import { TrainingModule } from "../../data/modules";
import { AssignedTraining } from "../../data/learner";
import { ScheduledAssessment } from "../../data/assessments";
import { JobRole, Site, Team, UserRecord, WorkArea } from "../../data/admin";
import { normalizeModuleRole } from "../../utils/modulePermissions";
import LearnerCoursePlayer from "../learner/LearnerCoursePlayer";

type CoursePanel = "users" | "modules" | "assignment";

interface CoursesScreenProps {
  currentRole: string | null;
  currentUserId: string | null;
  learnerProfileId: string;
  modules: TrainingModule[];
  assignedTraining: AssignedTraining[];
  scheduledAssessments: ScheduledAssessment[];
  users: UserRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  workAreas: WorkArea[];
  onAssignTraining: (
    moduleId: string,
    moduleTitle: string,
    learnerIds: string[],
    dueDate: string,
    assignedBy?: string | null
  ) => number;
  onUpdateTrainingProgress?: (id: string, progressPercentage: number, status: AssignedTraining["status"]) => void;
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
}

const statusStyles: Record<TrainingModule["status"], string> = {
  PUBLISHED: "border-color-success/20 bg-color-success-bg text-color-success",
  DRAFT: "border-brand-gold/20 bg-color-warning-bg text-brand-gold",
  ARCHIVED: "border-color-border-default bg-bg-subtle text-text-muted"
};

const getMonthLabel = (dateValue: string) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Unscheduled";
  return parsed.toLocaleDateString("en", { month: "short", year: "numeric" });
};

const getDefaultDueDate = () => {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);
  return dueDate.toISOString().split("T")[0];
};

export default function CoursesScreen({
  currentRole,
  currentUserId,
  learnerProfileId,
  modules,
  assignedTraining,
  scheduledAssessments,
  users,
  teams,
  jobRoles,
  sites,
  workAreas,
  onAssignTraining,
  onUpdateTrainingProgress,
  showToast
}: CoursesScreenProps) {
  const [activePanel, setActivePanel] = React.useState<CoursePanel>("modules");
  const [userSearch, setUserSearch] = React.useState("");
  const [assignmentModuleId, setAssignmentModuleId] = React.useState(modules[0]?.id || "");
  const [assignmentDueDate, setAssignmentDueDate] = React.useState(getDefaultDueDate);
  const [selectedAssigneeIds, setSelectedAssigneeIds] = React.useState<string[]>([]);
  const [activePlayerModule, setActivePlayerModule] = React.useState<TrainingModule | null>(null);

  const role = normalizeModuleRole(currentRole);
  const isTenantAdmin = role === "TENANT_ADMIN";
  const isManager = role === "ASSESSOR_MANAGER";
  const isLearner = role === "LEARNER";
  const canManageAssignments = isTenantAdmin || isManager;
  const canOpenStudio = role === "PLATFORM_ADMIN" || role === "TENANT_ADMIN" || role === "ASSESSOR_MANAGER" || role === "AUTHOR";

  const fallbackManager = users.find((user) => user.role === "ASSESSOR_MANAGER") || null;
  const currentUser =
    users.find((user) => user.id === currentUserId) ||
    (isManager ? fallbackManager : null) ||
    (isLearner ? users.find((user) => user.id === learnerProfileId || user.role === "LEARNER") || null : null);

  const scopedUsers = React.useMemo(() => {
    if (isLearner) {
      return currentUser ? [currentUser] : users.filter((user) => user.id === learnerProfileId);
    }

    if (isManager && currentUser) {
      return users.filter((user) => (
        user.siteId === currentUser.siteId &&
        user.workAreaId === currentUser.workAreaId &&
        user.status !== "Deactivated"
      ));
    }

    return users;
  }, [currentUser, isLearner, isManager, learnerProfileId, users]);

  const activeScopedUsers = scopedUsers.filter((user) => user.status !== "Deactivated");
  const scopedUserIds = new Set(scopedUsers.map((user) => user.id));
  const visibleAssignments = assignedTraining.filter((assignment) => scopedUserIds.has(assignment.learnerId));
  const visibleAssessments = scheduledAssessments.filter((assessment) => scopedUserIds.has(assessment.learnerId));

  const findTeam = (id?: string) => teams.find((team) => team.id === id);
  const findSite = (id?: string) => sites.find((site) => site.id === id);
  const findWorkArea = (id?: string) => workAreas.find((area) => area.id === id);
  const findJobRole = (id?: string) => jobRoles.find((jobRole) => jobRole.id === id);
  const findUser = (id?: string) => users.find((user) => user.id === id);
  const findModule = (id?: string) => modules.find((module) => module.id === id);

  const courseStats = modules.map((module) => {
    const courseAssignments = visibleAssignments.filter((assignment) => assignment.moduleId === module.id);
    const assignedUsers = courseAssignments
      .map((assignment) => findUser(assignment.learnerId))
      .filter((user): user is UserRecord => Boolean(user));
    const completedCount = courseAssignments.filter((assignment) => assignment.status === "Completed").length;
    const activeCount = courseAssignments.filter((assignment) => assignment.status !== "Completed").length;
    const assessmentCount = visibleAssessments.filter((assessment) => assessment.templateId.endsWith(module.id.slice(-1))).length;
    const teamsCovered = Array.from(new Set(assignedUsers.map((user) => user.teamId)))
      .map((teamId) => findTeam(teamId)?.name)
      .filter((teamName): teamName is string => Boolean(teamName));

    return {
      module,
      assignedCount: courseAssignments.length,
      completedCount,
      activeCount,
      assessmentCount,
      completionPercent: courseAssignments.length > 0 ? Math.round((completedCount / courseAssignments.length) * 100) : 0,
      teamsCovered
    };
  });

  const userRows = activeScopedUsers
    .map((user) => {
      const userAssignments = visibleAssignments.filter((assignment) => assignment.learnerId === user.id);
      return {
        user,
        team: findTeam(user.teamId),
        site: findSite(user.siteId),
        workArea: findWorkArea(user.workAreaId),
        jobRole: findJobRole(user.jobRoleId),
        activeAssignments: userAssignments.filter((assignment) => assignment.status !== "Completed").length,
        completedAssignments: userAssignments.filter((assignment) => assignment.status === "Completed").length
      };
    })
    .filter((row) => {
      const query = userSearch.trim().toLowerCase();
      if (!query) return true;
      return [
        row.user.name,
        row.user.email,
        row.user.role,
        row.team?.name,
        row.site?.name,
        row.workArea?.name,
        row.jobRole?.title
      ].some((value) => value?.toLowerCase().includes(query));
    });

  const selectedModule = findModule(assignmentModuleId) || modules[0] || null;
  const assignedUserIdsForSelectedModule = new Set(
    selectedModule
      ? assignedTraining
        .filter((assignment) => assignment.moduleId === selectedModule.id)
        .map((assignment) => assignment.learnerId)
      : []
  );
  const availableAssignees = activeScopedUsers.filter((user) => !assignedUserIdsForSelectedModule.has(user.id));
  const activeAssignments = visibleAssignments.filter((assignment) => assignment.status !== "Completed");
  const completedAssignments = visibleAssignments.filter((assignment) => assignment.status === "Completed");

  const totalAssigned = visibleAssignments.length;
  const totalCompleted = completedAssignments.length;
  const overallCompletion = totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 0;

  const departmentStats = teams
    .map((team) => ({
      label: team.name,
      code: team.code,
      count: activeScopedUsers.filter((user) => user.teamId === team.id).length
    }))
    .filter((item) => item.count > 0);
  const maxDepartmentCount = Math.max(...departmentStats.map((item) => item.count), 1);

  const monthStatsMap = new Map<string, number>();
  visibleAssignments.forEach((assignment) => {
    const label = getMonthLabel(assignment.dueDate);
    monthStatsMap.set(label, (monthStatsMap.get(label) || 0) + 1);
  });
  const monthStats = Array.from(monthStatsMap.entries()).map(([label, count]) => ({ label, count }));
  const maxMonthCount = Math.max(...monthStats.map((item) => item.count), 1);

  const scopeTitle = isTenantAdmin
    ? "Tenant-wide scope"
    : isManager
      ? "Manager domain scope"
      : isLearner
        ? "Personal scope"
        : "Catalog scope";
  const scopeDescription = isManager && currentUser
    ? `${findSite(currentUser.siteId)?.name || "Assigned site"} / ${findWorkArea(currentUser.workAreaId)?.name || "Assigned work area"}`
    : isTenantAdmin
      ? "All tenant users are visible for assignment and reporting."
      : isLearner
        ? "Only your assigned course records are visible."
        : "Course catalog is visible without assignment controls.";

  const toggleAssignee = (userId: string) => {
    setSelectedAssigneeIds((prev) => (
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    ));
  };

  const handleAssignCourse = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canManageAssignments || !selectedModule) {
      showToast("error", "You do not have permission to assign courses.");
      return;
    }

    if (selectedAssigneeIds.length === 0) {
      showToast("warning", "Select at least one eligible user.");
      return;
    }

    const assignedCount = onAssignTraining(
      selectedModule.id,
      selectedModule.title,
      selectedAssigneeIds,
      assignmentDueDate,
      currentUser?.id || currentUserId
    );

    if (assignedCount === 0) {
      showToast("warning", "Selected users already have this module assigned.");
      return;
    }

    setSelectedAssigneeIds([]);
    showToast("success", `Assigned ${selectedModule.title} to ${assignedCount} user${assignedCount === 1 ? "" : "s"}.`);
  };

  const openCourseStudio = () => {
    if (!canOpenStudio) {
      showToast("info", "Course Studio is available to platform admins, tenant admins, authors, and managers.");
      return;
    }

    window.open("/studio?fresh=1", "_blank", "noopener,noreferrer");
    showToast("info", "Course Studio opened in a new tab.");
  };

  const renderModuleCards = () => (
    <div className="space-y-4">
      {courseStats.map((course) => (
        <article
          key={course.module.id}
          className="card-hover rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md transition-default"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-radius-full border px-2 py-1 text-[10px] font-bold uppercase ${statusStyles[course.module.status]}`}>
                  {course.module.status}
                </span>
                <span className="rounded-radius-full border border-color-border-subtle bg-bg-subtle px-2 py-1 text-[10px] font-bold uppercase text-text-muted">
                  {course.module.version}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-brand-navy">{course.module.title}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">{course.module.description}</p>
            </div>

            <div className="grid min-w-[220px] grid-cols-3 gap-2 rounded-radius-md border border-color-border-subtle bg-bg-subtle p-3 text-center">
              <div>
                <div className="font-display text-xl font-bold text-brand-navy">{course.assignedCount}</div>
                <div className="text-[10px] font-bold uppercase text-text-muted">Assigned</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-brand-navy">{course.activeCount}</div>
                <div className="text-[10px] font-bold uppercase text-text-muted">Active</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-brand-navy">{course.completedCount}</div>
                <div className="text-[10px] font-bold uppercase text-text-muted">Complete</div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-radius-md border border-color-border-subtle bg-bg-surface p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                <Users size={12} />
                Departments
              </div>
              <p className="text-xs font-semibold text-brand-navy">
                {course.teamsCovered.slice(0, 2).join(", ") || "No assigned department yet"}
              </p>
            </div>

            <div className="rounded-radius-md border border-color-border-subtle bg-bg-surface p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                <Layers3 size={12} />
                Structure
              </div>
              <p className="text-xs font-semibold text-brand-navy">
                {course.module.slides.length} slides / {course.module.questions.length} questions
              </p>
              <p className="mt-1 text-[10px] text-text-muted">Owner: {course.module.owner}</p>
            </div>

            <div className="rounded-radius-md border border-color-border-subtle bg-bg-surface p-3 flex flex-col justify-between">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                  <CheckCircle2 size={12} />
                  Completion
                </div>
                <div className="h-2 overflow-hidden rounded-radius-full bg-color-border-subtle">
                  <div className="h-full rounded-radius-full bg-brand-teal" style={{ width: `${course.completionPercent}%` }} />
                </div>
                <p className="mt-1 text-[10px] font-semibold text-text-muted">{course.completionPercent}% complete</p>
              </div>
              {isLearner && (
                <button
                  type="button"
                  onClick={() => setActivePlayerModule(course.module)}
                  className="mt-3.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-radius-md bg-brand-gold text-xs font-bold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Start Course</span>
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );

  const renderUsersPanel = () => (
    <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">Scoped Users</div>
          <h3 className="font-display text-lg font-bold text-brand-navy">Users under assignment scope</h3>
        </div>
        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={userSearch}
            onChange={(event) => setUserSearch(event.target.value)}
            placeholder="Search users"
            className="h-10 w-full rounded-radius-md border border-color-border-default bg-color-bg-input pl-9 pr-3 text-xs text-brand-navy outline-none transition-default focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {userRows.map((row) => (
          <div key={row.user.id} className="rounded-radius-md border border-color-border-subtle bg-bg-surface p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="font-display text-sm font-bold text-brand-navy">{row.user.name}</div>
                <div className="mt-1 text-xs text-text-muted">{row.user.email}</div>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase">
                  <span className="rounded-radius-full bg-bg-white px-2 py-1 text-text-muted">{row.user.role}</span>
                  <span className="rounded-radius-full bg-bg-white px-2 py-1 text-text-muted">{row.team?.name || "No team"}</span>
                  <span className="rounded-radius-full bg-bg-white px-2 py-1 text-text-muted">{row.workArea?.name || "No work area"}</span>
                </div>
              </div>
              <div className="grid min-w-[200px] grid-cols-2 gap-2 text-center">
                <div className="rounded-radius-md bg-bg-white p-3">
                  <div className="font-display text-xl font-bold text-brand-navy">{row.activeAssignments}</div>
                  <div className="text-[10px] font-bold uppercase text-text-muted">Active</div>
                </div>
                <div className="rounded-radius-md bg-bg-white p-3">
                  <div className="font-display text-xl font-bold text-brand-navy">{row.completedAssignments}</div>
                  <div className="text-[10px] font-bold uppercase text-text-muted">Complete</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAssignmentRows = (rows: AssignedTraining[], title: string) => (
    <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
      <h3 className="mb-4 font-display text-base font-bold text-brand-navy">{title}</h3>
      <div className="space-y-2">
        {rows.length > 0 ? rows.map((assignment) => {
          const user = findUser(assignment.learnerId);
          const courseModule = findModule(assignment.moduleId);
          return (
            <div key={assignment.id} className="rounded-radius-md border border-color-border-subtle bg-bg-surface p-3">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-sm font-bold text-brand-navy">{courseModule?.title || assignment.moduleTitle}</div>
                  <div className="mt-1 text-xs text-text-muted">
                    {user?.name || assignment.learnerId} / Due {assignment.dueDate}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-radius-full bg-bg-white px-2 py-1 text-[10px] font-bold uppercase text-text-muted">
                    {assignment.status}
                  </span>
                  <span className="rounded-radius-full bg-color-secondary-bg px-2 py-1 text-[10px] font-bold uppercase text-brand-teal">
                    {assignment.progressPercentage}%
                  </span>
                </div>
              </div>
            </div>
          );
        }) : (
          <p className="text-xs text-text-muted">No {title.toLowerCase()} in the current scope.</p>
        )}
      </div>
    </div>
  );

  const renderAssignmentPanel = () => (
    <div className="space-y-4">
      <form onSubmit={handleAssignCourse} className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">Assignment</div>
            <h3 className="font-display text-lg font-bold text-brand-navy">Assign Module</h3>
          </div>
          <Send size={18} className="text-brand-teal" />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-text-muted">Module</span>
            <select
              value={selectedModule?.id || ""}
              onChange={(event) => {
                setAssignmentModuleId(event.target.value);
                setSelectedAssigneeIds([]);
              }}
              className="h-10 w-full rounded-radius-md border border-color-border-default bg-color-bg-input px-3 text-xs font-semibold text-brand-navy outline-none transition-default focus:ring-2 focus:ring-brand-teal"
            >
              {modules.map((module) => (
                <option key={module.id} value={module.id}>{module.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-text-muted">Due Date</span>
            <input
              type="date"
              value={assignmentDueDate}
              onChange={(event) => setAssignmentDueDate(event.target.value)}
              className="h-10 w-full rounded-radius-md border border-color-border-default bg-color-bg-input px-3 text-xs font-semibold text-brand-navy outline-none transition-default focus:ring-2 focus:ring-brand-teal"
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Eligible Users</span>
            <button
              type="button"
              onClick={() => setSelectedAssigneeIds(availableAssignees.map((user) => user.id))}
              disabled={availableAssignees.length === 0}
              className="text-[10px] font-bold text-brand-teal transition-default hover:text-brand-navy disabled:cursor-not-allowed disabled:text-text-muted"
            >
              Select all
            </button>
          </div>
          <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
            {availableAssignees.length > 0 ? availableAssignees.map((user) => (
              <label
                key={user.id}
                className="flex cursor-pointer items-start gap-2 rounded-radius-md border border-color-border-subtle bg-bg-subtle p-2.5 transition-default hover:border-brand-teal/40"
              >
                <input
                  type="checkbox"
                  checked={selectedAssigneeIds.includes(user.id)}
                  onChange={() => toggleAssignee(user.id)}
                  className="mt-0.5 h-4 w-4 accent-brand-teal"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-brand-navy">{user.name}</span>
                  <span className="block text-[10px] text-text-muted">
                    {findTeam(user.teamId)?.name || "Team"} / {findWorkArea(user.workAreaId)?.name || "Work area"}
                  </span>
                </span>
              </label>
            )) : (
              <div className="rounded-radius-md border border-color-border-subtle bg-bg-subtle p-3 text-xs text-text-muted md:col-span-2">
                All eligible users in this scope already have this module assigned.
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={!selectedModule || selectedAssigneeIds.length === 0}
          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-radius-md bg-brand-teal px-4 text-xs font-bold text-bg-white shadow-sm transition-default hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send size={14} />
          Assign to {selectedAssigneeIds.length || 0} User{selectedAssigneeIds.length === 1 ? "" : "s"}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {renderAssignmentRows(activeAssignments, "Active Assignments")}
        {renderAssignmentRows(completedAssignments, "Completed Assignments")}
      </div>
    </div>
  );

  const renderActivePanel = () => {
    if (canManageAssignments && activePanel === "users") return renderUsersPanel();
    if (canManageAssignments && activePanel === "assignment") return renderAssignmentPanel();
    return renderModuleCards();
  };

  return (
    <div className="space-y-6">
      <section className="card-hover rounded-radius-md border border-color-border-subtle bg-bg-white p-6 shadow-md">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-teal">
              <BookOpen size={15} />
              Course Operations
            </div>
            <h2 className="font-display text-2xl font-bold text-brand-navy">
              Users, modules, and assignments
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Tenant admins can manage all tenant users. Managers see only their assigned domain and can assign modules only inside that scope.
            </p>
          </div>

          {canOpenStudio && (
            <button
              type="button"
              onClick={openCourseStudio}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-radius-md bg-brand-gold px-5 text-sm font-bold text-brand-navy shadow-gold-glow transition-default hover:bg-brand-glow"
            >
              <ExternalLink size={16} />
              Open Studio
            </button>
          )}
        </div>
      </section>

      <section className={`grid grid-cols-1 gap-6 ${canManageAssignments ? "xl:grid-cols-[220px_minmax(0,1fr)_340px]" : "xl:grid-cols-[minmax(0,1fr)_340px]"}`}>
        {canManageAssignments && (
          <nav className="rounded-radius-md border border-color-border-subtle bg-bg-white p-3 shadow-md xl:sticky xl:top-24 xl:self-start">
            {[
              { id: "users" as const, label: "Users", value: activeScopedUsers.length, icon: <Users size={16} /> },
              { id: "modules" as const, label: "Modules", value: modules.length, icon: <BookOpen size={16} /> },
              { id: "assignment" as const, label: "Assignment", value: visibleAssignments.length, icon: <ClipboardList size={16} /> }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePanel(item.id)}
                className={`mb-1 flex h-12 w-full items-center justify-between rounded-radius-md px-3 text-left text-sm font-bold transition-default ${activePanel === item.id
                  ? "bg-bg-subtle text-brand-navy shadow-sm"
                  : "text-text-secondary hover:bg-bg-subtle hover:text-brand-navy"
                  }`}
              >
                <span className="flex items-center gap-2">
                  <span className={activePanel === item.id ? "text-brand-gold" : "text-brand-teal"}>{item.icon}</span>
                  {item.label}
                </span>
                <span className="rounded-radius-full bg-bg-white px-2 py-0.5 text-[10px] text-text-muted">{item.value}</span>
              </button>
            ))}
          </nav>
        )}

        <div>{renderActivePanel()}</div>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">Visibility Scope</div>
                <h3 className="font-display text-base font-bold text-brand-navy">{scopeTitle}</h3>
              </div>
              <Building2 size={20} className="text-brand-teal" />
            </div>
            <p className="text-xs leading-5 text-text-secondary">{scopeDescription}</p>
            {currentUser && (
              <div className="mt-4 rounded-radius-md bg-bg-subtle p-3 text-xs">
                <div className="font-bold text-brand-navy">{currentUser.name}</div>
                <div className="mt-1 text-text-muted">
                  {findJobRole(currentUser.jobRoleId)?.title || "Assigned role"} / {findTeam(currentUser.teamId)?.name || "Assigned team"}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Users", value: activeScopedUsers.length, icon: <UserRoundCheck size={16} /> },
              { label: "Modules", value: modules.length, icon: <BookOpen size={16} /> },
              { label: "Active", value: activeAssignments.length, icon: <Clock size={16} /> },
              { label: "Complete", value: `${overallCompletion}%`, icon: <CheckCircle2 size={16} /> }
            ].map((item) => (
              <div key={item.label} className="rounded-radius-md border border-color-border-subtle bg-bg-white p-4 shadow-sm">
                <div className="mb-2 text-brand-teal">{item.icon}</div>
                <div className="font-display text-2xl font-bold text-brand-navy">{item.value}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-brand-teal" />
              <h3 className="font-display text-sm font-bold text-brand-navy">By Department</h3>
            </div>
            <div className="space-y-3">
              {departmentStats.map((item) => (
                <div key={item.code}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-text-secondary">{item.label}</span>
                    <span className="font-bold text-brand-navy">{item.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-radius-full bg-bg-subtle">
                    <div
                      className="h-full rounded-radius-full bg-brand-teal"
                      style={{ width: `${Math.max(8, Math.round((item.count / maxDepartmentCount) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-radius-md border border-color-border-subtle bg-bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={16} className="text-brand-teal" />
              <h3 className="font-display text-sm font-bold text-brand-navy">Monthly Due Volume</h3>
            </div>
            <div className="space-y-3">
              {monthStats.length > 0 ? monthStats.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-text-secondary">{item.label}</span>
                    <span className="font-bold text-brand-navy">{item.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-radius-full bg-bg-subtle">
                    <div
                      className="h-full rounded-radius-full bg-brand-gold"
                      style={{ width: `${Math.max(8, Math.round((item.count / maxMonthCount) * 100))}%` }}
                    />
                  </div>
                </div>
              )) : (
                <p className="text-xs text-text-muted">No assignment due dates are visible in this scope.</p>
              )}
            </div>
          </div>
        </aside>
      </section>

      {activePlayerModule && (
        <LearnerCoursePlayer
          module={activePlayerModule}
          onClose={() => setActivePlayerModule(null)}
          onComplete={() => {
            if (onUpdateTrainingProgress) {
              const assignment = assignedTraining.find(
                (t) => t.learnerId === learnerProfileId && t.moduleId === activePlayerModule.id
              );
              if (assignment) {
                onUpdateTrainingProgress(assignment.id, 100, "Completed");
              }
            }
            setActivePlayerModule(null);
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}
