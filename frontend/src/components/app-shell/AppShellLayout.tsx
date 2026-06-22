"use client";

import React, { useState, useEffect } from "react";
import { Download, ShieldAlert } from "lucide-react";
import { NavItem, Workspace } from "../../types/navigation";
import { navigationTree } from "../../config/navigation";
import Header from "./Header";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import ToastContainer from "./ToastContainer";
import PlaceholderView from "./PlaceholderView";

import { AssignedTraining } from "../../data/learner";
import { initialReportTemplates } from "../../data/reports";
import { initialCertificateTemplates } from "../../data/certificates";

import AdminContentRouter from "./AdminContentRouter";
import MatrixScreen from "../compliance/MatrixScreen";
import ReportsRouter from "../reports/ReportsRouter";
import LearnerRouter from "../learner/LearnerRouter";
import ManagerVerifyCompetencyScreen from "../manager/ManagerVerifyCompetencyScreen";
import ManagerDashboardScreen from "../manager/ManagerDashboardScreen";
import PlatformRouter from "../platform/PlatformRouter";
import CoursesScreen from "../courses/CoursesScreen";
import UsersScreen from "../admin/UsersScreen";

import { checkRouteCoverage } from "../../utils/routeCoverage";
import { isSafeNavId, updateUrlHash } from "../../utils/navigation";
import { normalizeModuleRole } from "../../utils/modulePermissions";
import { getCookie } from "../../lib/devAuth";

// Hooks
import { useToastQueue } from "../../hooks/useToastQueue";
import { useAdminData } from "../../hooks/useAdminData";
import { useComplianceData } from "../../hooks/useComplianceData";
import { useAuthoringData } from "../../hooks/useAuthoringData";
import { useAssessmentsData } from "../../hooks/useAssessmentsData";
import { useReportsData } from "../../hooks/useReportsData";
import { useCertificatesData } from "../../hooks/useCertificatesData";
import { useNotificationsData } from "../../hooks/useNotificationsData";
import { useSettingsData } from "../../hooks/useSettingsData";
import { useProfileLearnerData } from "../../hooks/useProfileLearnerData";
import { usePlatformData } from "../../hooks/usePlatformData";

const findNavItem = (items: NavItem[], pageId: string): NavItem | undefined => {
  for (const item of items) {
    if (item.id === pageId) return item;
    if (item.children) {
      const child = findNavItem(item.children, pageId);
      if (child) return child;
    }
  }
  return undefined;
};

const getDefaultItemForWorkspace = (workspace: Workspace): NavItem => {
  const preferredDefaults: Record<string, string> = {
    learner_app: "ln_dashboard"
  };
  const preferredId = preferredDefaults[workspace.id];
  return (preferredId && findNavItem(workspace.items, preferredId)) || workspace.items[0];
};

const isNavItemAvailable = (item: NavItem, assignedTraining: AssignedTraining[] = []): boolean => {
  if (item.status === "later") return false;
  if (item.status === "gated_by: training_complete") {
    return assignedTraining.some((t) => t.status === "Completed");
  }
  return !item.status?.startsWith("gated_by:");
};

const isAllowedForRole = (roles: string[] | undefined, currentRole: string | null): boolean => {
  if (!roles || roles.length === 0 || !currentRole) return true;
  return roles.includes(currentRole);
};

const filterNavItemsForRole = (items: NavItem[], currentRole: string | null): NavItem[] => {
  return items
    .filter((item) => isAllowedForRole(item.roles, currentRole))
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) => isAllowedForRole(child.roles, currentRole))
    }));
};

const filterWorkspaceForRole = (workspace: Workspace, currentRole: string | null): Workspace | null => {
  if (!isAllowedForRole(workspace.roles, currentRole)) return null;

  const items = filterNavItemsForRole(workspace.items, currentRole);
  if (items.length === 0) return null;

  return { ...workspace, items };
};

interface DevWorkspaceAccess {
  ids: string[];
  defaultWorkspace?: string;
  defaultPage?: string;
}

let cachedWorkspaceAccessKey = "";
let cachedWorkspaceAccess: DevWorkspaceAccess | null = null;

const readWorkspaceAccess = (): DevWorkspaceAccess | null => {
  const rawWorkspaces = getCookie("dev_workspaces");
  const rawDefaultWorkspace = getCookie("dev_default_workspace") || "";
  const rawDefaultPage = getCookie("dev_default_page") || "";
  const accessKey = `${rawWorkspaces || ""}|${rawDefaultWorkspace}|${rawDefaultPage}`;

  if (accessKey === cachedWorkspaceAccessKey) {
    return cachedWorkspaceAccess;
  }

  cachedWorkspaceAccessKey = accessKey;

  if (!rawWorkspaces) {
    cachedWorkspaceAccess = null;
    return cachedWorkspaceAccess;
  }

  try {
    const parsed = JSON.parse(rawWorkspaces);
    if (!Array.isArray(parsed)) {
      cachedWorkspaceAccess = null;
      return cachedWorkspaceAccess;
    }

    const ids = parsed.filter((value): value is string => (
      typeof value === "string" &&
      isSafeNavId(value) &&
      navigationTree.some((workspace) => workspace.id === value)
    ));

    if (ids.length === 0) {
      cachedWorkspaceAccess = null;
      return cachedWorkspaceAccess;
    }

    cachedWorkspaceAccess = {
      ids,
      defaultWorkspace: rawDefaultWorkspace || undefined,
      defaultPage: rawDefaultPage || undefined
    };
    return cachedWorkspaceAccess;
  } catch {
    console.warn("EuclidPro Workspace Access: Invalid developer workspace entitlement cookie.");
    cachedWorkspaceAccess = null;
    return cachedWorkspaceAccess;
  }
};

const subscribeWorkspaceAccess = (onStoreChange: () => void) => {
  if (typeof window === "undefined") return () => { };
  window.addEventListener("focus", onStoreChange);
  return () => window.removeEventListener("focus", onStoreChange);
};

const getServerWorkspaceAccess = () => null;

export default function AppShellLayout() {
  // Navigation State
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>(navigationTree[1]); // Default to Admin Workspace
  const [activeItem, setActiveItem] = useState<NavItem>(navigationTree[1].items[0]); // Default to Dashboard
  const workspaceAccess = React.useSyncExternalStore(
    subscribeWorkspaceAccess,
    readWorkspaceAccess,
    getServerWorkspaceAccess
  );

  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const syncRole = () => {
      setCurrentRole(getCookie("dev_user_role"));
      setCurrentUserId(getCookie("dev_user_id"));
    };
    syncRole();
    if (typeof window !== "undefined") {
      window.addEventListener("focus", syncRole);
      return () => window.removeEventListener("focus", syncRole);
    }
  }, []);

  // UI Layout State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRtl, setIsRtl] = useState(false);

  const [isWorkspaceDark, setIsWorkspaceDark] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("euclid_workspace_theme") === "dark";
    }
    return false;
  });

  const handleToggleTheme = () => {
    setIsWorkspaceDark((prev) => {
      const next = !prev;
      localStorage.setItem("euclid_workspace_theme", next ? "dark" : "light");
      return next;
    });
  };

  // Custom Hooks
  const { toasts, showToast, dismissToast } = useToastQueue();
  const {
    users,
    teams,
    jobRoles,
    sites,
    workAreas,
    handleAddUser,
    handleEditUser,
    handleDeactivateUser,
    handleActivateUser,
    handleImportUsers,
    handleAddTeam,
    handleEditTeam,
    handleDeleteTeam,
    handleAddJobRole,
    handleEditJobRole,
    handleDeleteJobRole,
    handleAddSite,
    handleEditSite,
    handleDeleteSite,
    handleAddWorkArea,
    handleEditWorkArea,
    handleDeleteWorkArea
  } = useAdminData();

  const {
    competencies,
    certRules,
    mappings,
    complianceRecords,
    handleAddCompetency,
    handleEditCompetency,
    handleDeleteCompetency,
    handleAddRule,
    handleEditRule,
    handleDeleteRule,
    handleAddMapping,
    handleEditMapping,
    handleDeleteMapping,
    handleUpdateComplianceRecord
  } = useComplianceData();

  const {
    modules
  } = useAuthoringData();

  const {
    scheduledAssessments
  } = useAssessmentsData();

  const {
    reports,
    handleGenerateReport,
    handleDeleteReport
  } = useReportsData();

  const {
    issuedCertificates,
    handleUpdateCertificateStatus
  } = useCertificatesData();

  const {
    notifications,
    notificationRules,
    handleUpdateNotificationStatus,
    handleToggleNotificationRule,
    handleMarkAllNotificationsRead
  } = useNotificationsData();

  const {
    tenantSettings,
    securitySettings,
    integrations,
    auditEvents,
    handleSaveTenantSettings,
    handleSaveSecuritySettings,
    handleUpdateIntegration
  } = useSettingsData();

  const {
    profile,
    profileActivities,
    assignedTraining,
    handleSaveProfile,
    handleUpdateTrainingProgress,
    handleAssignTraining
  } = useProfileLearnerData();

  const {
    tenants,
    platformUsers,
    baselines,
    globalEvents,
    supportSessions,
    activeSupportSession,
    handleCreateTenant,
    handleSuspendTenant,
    handleReactivateTenant,
    handleToggleUserRole,
    handleToggleUserStatus,
    handleProvisionBaseline,
    handleStartImpersonation,
    handleEndImpersonation
  } = usePlatformData(showToast);

  const availableWorkspaces = React.useMemo(() => {
    const currentRoleKey = normalizeModuleRole(currentRole);
    const source = workspaceAccess?.ids.length
      ? navigationTree.filter((workspace) => workspaceAccess.ids.includes(workspace.id))
      : navigationTree;
    const allowed = source
      .map((workspace) => filterWorkspaceForRole(workspace, currentRoleKey))
      .filter((workspace): workspace is Workspace => Boolean(workspace));
    return allowed.length > 0 ? allowed : source;
  }, [currentRole, workspaceAccess]);

  const getDefaultWorkspace = React.useCallback(() => {
    if (workspaceAccess?.defaultWorkspace) {
      const preferred = availableWorkspaces.find((workspace) => workspace.id === workspaceAccess.defaultWorkspace);
      if (preferred) return preferred;
    }
    return (
      availableWorkspaces.find((workspace) => workspace.id === "admin_workspace") ||
      availableWorkspaces[0] ||
      navigationTree[1]
    );
  }, [availableWorkspaces, workspaceAccess]);

  const getDefaultItem = React.useCallback((workspace: Workspace) => {
    if (workspaceAccess?.defaultPage) {
      const preferredItem = findNavItem(workspace.items, workspaceAccess.defaultPage);
      if (preferredItem && isNavItemAvailable(preferredItem, assignedTraining)) {
        return preferredItem;
      }
    }
    return getDefaultItemForWorkspace(workspace);
  }, [assignedTraining, workspaceAccess]);

  // Sync workspace and activeItem from URL Hash on mount
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      const defaultWorkspace = getDefaultWorkspace();
      const defaultItem = getDefaultItem(defaultWorkspace);

      if (!hash) {
        setActiveWorkspace(defaultWorkspace);
        setActiveItem(defaultItem);
        updateUrlHash(defaultWorkspace.id, defaultItem.id);
        return;
      }

      const params = new URLSearchParams(hash);
      const wsId = params.get("workspace");
      const pageId = params.get("page");

      if (isSafeNavId(wsId)) {
        const foundWs = availableWorkspaces.find((w) => w.id === wsId);
        if (foundWs) {
          setActiveWorkspace(foundWs);
          if (isSafeNavId(pageId)) {
            const foundItem = findNavItem(foundWs.items, pageId);
            if (foundItem && isNavItemAvailable(foundItem, assignedTraining)) {
              setActiveItem(foundItem);
            } else {
              const defaultItem = getDefaultItemForWorkspace(foundWs);
              setActiveItem(defaultItem);
              updateUrlHash(foundWs.id, defaultItem.id);
            }
          } else {
            setActiveItem(getDefaultItem(foundWs));
          }
        } else {
          setActiveWorkspace(defaultWorkspace);
          setActiveItem(defaultItem);
          updateUrlHash(defaultWorkspace.id, defaultItem.id);
        }
      } else {
        setActiveWorkspace(defaultWorkspace);
        setActiveItem(defaultItem);
        updateUrlHash(defaultWorkspace.id, defaultItem.id);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [assignedTraining, availableWorkspaces, getDefaultItem, getDefaultWorkspace]);

  // Run route coverage checks on mount
  useEffect(() => {
    const coverage = checkRouteCoverage(navigationTree);
    if (coverage.uncovered.length > 0) {
      console.warn("EuclidPro Routing Warning: Uncovered routes detected in navigation tree:", coverage.uncovered);
    } else {
      console.log("EuclidPro Routing: All routes verified and covered.");
    }
  }, []);

  const handleWorkspaceChange = (ws: Workspace) => {
    if (!availableWorkspaces.some((workspace) => workspace.id === ws.id)) {
      showToast("warning", `"${ws.label}" is outside the current account entitlement.`);
      return;
    }
    setActiveWorkspace(ws);
    const defaultPage = getDefaultItem(ws);
    setActiveItem(defaultPage);
    setIsSidebarOpen(false);
    updateUrlHash(ws.id, defaultPage.id);
    showToast("info", `Switched to ${ws.label}`);
  };

  const handlePageChange = (item: NavItem) => {
    if (!isNavItemAvailable(item, assignedTraining)) {
      if (item.status === "later") {
        showToast("warning", `"${item.label}" is currently scheduled for future development.`);
      } else {
        showToast("warning", `"${item.label}" is gated until the required prerequisite is complete.`);
      }
      return;
    }
    if (item.id === "ad_editor_studio" || item.id === "mg_editor_studio") {
      window.open("/studio?fresh=1", "_blank");
      return;
    }
    setActiveItem(item);
    setIsSidebarOpen(false);
    updateUrlHash(activeWorkspace.id, item.id);
  };

  const isLearnerWorkspace = activeWorkspace.id === "learner_app";

  // Route/View resolver inside main container
  const renderContentView = () => {
    if (activeItem.id === "courses") {
      return (
        <CoursesScreen
          currentRole={currentRole}
          modules={modules}
          assignedTraining={assignedTraining}
          scheduledAssessments={scheduledAssessments}
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          currentUserId={currentUserId}
          learnerProfileId={profile.id}
          onAssignTraining={handleAssignTraining}
          onUpdateTrainingProgress={handleUpdateTrainingProgress}
          showToast={showToast}
        />
      );
    }

    if (activeWorkspace.id === "admin_workspace") {
      return (
        <AdminContentRouter
          activeItem={activeItem}
          activeWorkspace={activeWorkspace}
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          competencies={competencies}
          certRules={certRules}
          mappings={mappings}
          complianceRecords={complianceRecords}
          modules={modules}
          assignedTraining={assignedTraining}
          scheduledAssessments={scheduledAssessments}
          onAddUser={handleAddUser}
          onEditUser={handleEditUser}
          onDeactivateUser={handleDeactivateUser}
          onActivateUser={handleActivateUser}
          onImportUsers={handleImportUsers}
          onAddTeam={handleAddTeam}
          onEditTeam={handleEditTeam}
          onDeleteTeam={handleDeleteTeam}
          onAddJobRole={handleAddJobRole}
          onEditJobRole={handleEditJobRole}
          onDeleteJobRole={handleDeleteJobRole}
          onAddSite={handleAddSite}
          onEditSite={handleEditSite}
          onDeleteSite={handleDeleteSite}
          onAddWorkArea={handleAddWorkArea}
          onEditWorkArea={handleEditWorkArea}
          onDeleteWorkArea={handleDeleteWorkArea}
          onAddCompetency={handleAddCompetency}
          onEditCompetency={handleEditCompetency}
          onDeleteCompetency={handleDeleteCompetency}
          onAddRule={handleAddRule}
          onEditRule={handleEditRule}
          onDeleteRule={handleDeleteRule}
          onAddMapping={handleAddMapping}
          onEditMapping={handleEditMapping}
          onDeleteMapping={handleDeleteMapping}
          onUpdateComplianceRecord={handleUpdateComplianceRecord}
          reports={reports}
          reportTemplates={initialReportTemplates}
          onGenerateReport={handleGenerateReport}
          onDeleteReport={handleDeleteReport}
          issuedCertificates={issuedCertificates}
          certificateTemplates={initialCertificateTemplates}
          onUpdateCertificateStatus={handleUpdateCertificateStatus}
          notifications={notifications}
          notificationRules={notificationRules}
          onUpdateNotificationStatus={handleUpdateNotificationStatus}
          onToggleNotificationRule={handleToggleNotificationRule}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          auditEvents={auditEvents}
          tenantSettings={tenantSettings}
          onSaveTenantSettings={handleSaveTenantSettings}
          securitySettings={securitySettings}
          onSaveSecuritySettings={handleSaveSecuritySettings}
          integrations={integrations}
          onUpdateIntegration={handleUpdateIntegration}
          showToast={showToast}
          onPageChange={handlePageChange}
        />
      );
    }

    if (activeWorkspace.id === "manager_view") {
      const isScopedManager = normalizeModuleRole(currentRole) === "ASSESSOR_MANAGER";
      const managerUser =
        users.find((user) => user.id === currentUserId) ||
        (isScopedManager ? users.find((user) => user.role === "ASSESSOR_MANAGER") || null : null);
      const managerScopedUsers = isScopedManager && managerUser
        ? users.filter((user) => user.siteId === managerUser.siteId && user.workAreaId === managerUser.workAreaId)
        : users;
      const managerScopedSites = isScopedManager && managerUser
        ? sites.filter((site) => site.id === managerUser.siteId)
        : sites;
      const managerScopedWorkAreas = isScopedManager && managerUser
        ? workAreas.filter((area) => area.id === managerUser.workAreaId)
        : workAreas;

      if (activeItem.id === "mg_dashboard") {
        return (
          <ManagerDashboardScreen
            users={users}
            complianceRecords={complianceRecords}
            showToast={showToast}
            onPageChange={handlePageChange}
            verifyPageItem={activeWorkspace.items.find((it) => it.id === "mg_verify")}
            matrixPageItem={activeWorkspace.items.find((it) => it.id === "mg_matrix")}
          />
        );
      }
      if (activeItem.id === "mg_users") {
        return (
          <UsersScreen
            users={managerScopedUsers}
            teams={teams}
            jobRoles={jobRoles}
            sites={managerScopedSites}
            workAreas={managerScopedWorkAreas}
            onAddUser={handleAddUser}
            onEditUser={handleEditUser}
            onDeactivateUser={handleDeactivateUser}
            onActivateUser={handleActivateUser}
            onImportUsers={handleImportUsers}
            showToast={showToast}
            scopeLabel={isScopedManager ? "Manager domain user directory" : "Tenant-wide user directory"}
          />
        );
      }
      if (activeItem.id === "mg_verify") {
        return (
          <ManagerVerifyCompetencyScreen
            users={users}
            competencies={competencies}
            complianceRecords={complianceRecords}
            teams={teams}
            jobRoles={jobRoles}
            sites={sites}
            onUpdateComplianceRecord={handleUpdateComplianceRecord}
            showToast={showToast}
          />
        );
      }
      if (activeItem.id === "mg_matrix") {
        return (
          <MatrixScreen
            users={users}
            competencies={competencies}
            complianceRecords={complianceRecords}
            teams={teams}
            jobRoles={jobRoles}
            sites={sites}
            onUpdateComplianceRecord={handleUpdateComplianceRecord}
            showToast={showToast}
          />
        );
      }
      if (activeItem.id === "mg_reports") {
        return (
          <ReportsRouter
            reports={reports}
            templates={initialReportTemplates}
            sites={sites}
            onGenerateReport={handleGenerateReport}
            onDeleteReport={handleDeleteReport}
            showToast={showToast}
          />
        );
      }
    }

    if (activeWorkspace.id === "learner_app") {
      const currentUserRecord = users.find((u) => u.id === profile.id) || null;
      const currentSite = currentUserRecord ? sites.find((s) => s.id === currentUserRecord.siteId) || null : null;
      const currentJobRole = currentUserRecord ? jobRoles.find((r) => r.id === currentUserRecord.jobRoleId) || null : null;
      const currentTeam = currentUserRecord ? teams.find((t) => t.id === currentUserRecord.teamId) || null : null;
      const learnerAssignedTraining = assignedTraining.filter((training) => training.learnerId === profile.id);

      return (
        <LearnerRouter
          activeItem={activeItem}
          activeWorkspace={activeWorkspace}
          learnerName={profile.name}
          learnerId={profile.id}
          assignedTraining={learnerAssignedTraining}
          issuedCertificates={issuedCertificates}
          scheduledAssessments={scheduledAssessments}
          profile={profile}
          activities={profileActivities}
          userRecord={currentUserRecord}
          site={currentSite}
          jobRole={currentJobRole}
          team={currentTeam}
          onSaveProfile={handleSaveProfile}
          onUpdateCertificateStatus={handleUpdateCertificateStatus}
          showToast={showToast}
          onPageChange={handlePageChange}
        />
      );
    }

    if (activeWorkspace.id === "platform_console") {
      return (
        <PlatformRouter
          activeItem={activeItem}
          activeWorkspace={activeWorkspace}
          tenants={tenants}
          platformUsers={platformUsers}
          baselines={baselines}
          globalEvents={globalEvents}
          supportSessions={supportSessions}
          activeSupportSession={activeSupportSession}
          onCreateTenant={handleCreateTenant}
          onSuspendTenant={handleSuspendTenant}
          onReactivateTenant={handleReactivateTenant}
          onToggleUserRole={handleToggleUserRole}
          onToggleUserStatus={handleToggleUserStatus}
          onProvisionBaseline={handleProvisionBaseline}
          onStartImpersonation={handleStartImpersonation}
          onEndImpersonation={handleEndImpersonation}
          showToast={showToast}
          onPageChange={handlePageChange}
        />
      );
    }

    // Fallback to placeholder view
    return (
      <PlaceholderView
        activeItem={activeItem}
        activeWorkspace={activeWorkspace}
        showToast={showToast}
      />
    );
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`min-h-screen flex flex-col bg-bg-base font-body antialiased ${isRtl ? "font-body-rtl" : ""
        } ${isWorkspaceDark ? "workspace-dark" : ""}`}
    >
      {activeSupportSession && (
        <div className="bg-brand-gold text-brand-navy p-3 text-xs font-bold flex items-center justify-between border-b border-color-border-gold shadow-md shrink-0 z-50">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="animate-pulse text-brand-navy" />
            <span>
              IMPERSONATION ACTIVE: Viewing as tenant admin for{" "}
              <strong>
                {tenants.find((t) => t.id === activeSupportSession.tenantId)?.name ||
                  activeSupportSession.tenantId}
              </strong>
              . Reason: <em>&quot;{activeSupportSession.reason}&quot;</em>. All actions are audited.
            </span>
          </div>
          <button
            type="button"
            onClick={handleEndImpersonation}
            className="px-3 py-1 bg-brand-navy text-bg-white hover:opacity-90 rounded-radius-sm text-[10px] uppercase font-extrabold tracking-wider transition-default shadow-sm"
          >
            End Impersonation
          </button>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onClose={dismissToast} />

      {/* Global Header */}
      <Header
        activeWorkspace={activeWorkspace}
        availableWorkspaces={availableWorkspaces}
        onWorkspaceChange={handleWorkspaceChange}
        isRtl={isRtl}
        onToggleRtl={() => {
          setIsRtl(!isRtl);
          showToast("success", `Direction changed to ${!isRtl ? "RTL (Arabic)" : "LTR"}`);
        }}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        showToast={showToast}
        isLearnerWorkspace={isLearnerWorkspace}
        isDark={isWorkspaceDark}
        onToggleDark={handleToggleTheme}
      />

      {/* Main Body Layout */}
      <div className="flex-1 flex relative">
        {/* Sidebar Navigation */}
        <Sidebar
          activeWorkspace={activeWorkspace}
          activeItem={activeItem}
          onPageChange={handlePageChange}
          isSidebarOpen={isSidebarOpen}
          onCloseSidebar={() => setIsSidebarOpen(false)}
          isLearnerWorkspace={isLearnerWorkspace}
          isCollapsed={isSidebarCollapsed}
        />

        {/* Main Content Area */}
        <main
          className={`flex-1 min-w-0 p-4 md:p-6 lg:p-8 flex flex-col admin-bg-pattern relative ${isLearnerWorkspace ? "pb-24 lg:pb-8" : ""
            }`}
        >
          <div className="flex-1 max-w-[var(--content-max-width)] w-full mx-auto flex flex-col gap-6">
            {/* Page Title & Breadcrumbs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <nav className="text-xs text-text-secondary font-medium mb-1">
                  <span>{activeWorkspace.label}</span>
                  <span className="mx-1.5">/</span>
                  <span className="text-text-muted">{activeItem.label}</span>
                </nav>
                <h1 className="font-display font-bold text-2xl md:text-3xl text-brand-navy tracking-tight">
                  {activeItem.label}
                </h1>
              </div>

              {!isLearnerWorkspace && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => showToast("info", "Syncing with cloud baseline...")}
                    className="px-3.5 py-2 text-xs font-semibold rounded-radius-md border border-color-border-default hover:bg-bg-white transition-default text-text-secondary"
                  >
                    Sync Schema
                  </button>
                  <button
                    onClick={() => showToast("success", "Export completed successfully")}
                    className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    Export PDF
                  </button>
                </div>
              )}
            </div>

            {/* View Switching Logic */}
            {renderContentView()}
          </div>
        </main>
      </div>

      {/* Bottom Navigation for Learner Workspace */}
      {isLearnerWorkspace && (
        <BottomNav
          activeWorkspace={activeWorkspace}
          activeItem={activeItem}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
