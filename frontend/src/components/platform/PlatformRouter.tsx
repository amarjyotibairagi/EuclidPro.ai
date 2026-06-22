"use client";
import React from "react";
import { NavItem, Workspace } from "../../types/navigation";
import {
  TenantRecord,
  PlatformUserRecord,
  TenantProvisioningBaseline,
  SupportSession,
  GlobalAuditEvent
} from "../../data/platform";

import TenantsScreen from "./TenantsScreen";
import TenantOnboardingScreen from "./TenantOnboardingScreen";
import PlatformUsersScreen from "./PlatformUsersScreen";
import GlobalAuditScreen from "./GlobalAuditScreen";
import SupportImpersonationScreen from "./SupportImpersonationScreen";
import PlaceholderView from "../app-shell/PlaceholderView";
import ConfigVersionHistoryScreen from "../access-control/ConfigVersionHistoryScreen";

interface PlatformRouterProps {
  activeItem: NavItem;
  activeWorkspace: Workspace;
  
  // Data States
  tenants: TenantRecord[];
  platformUsers: PlatformUserRecord[];
  baselines: TenantProvisioningBaseline[];
  globalEvents: GlobalAuditEvent[];
  supportSessions: SupportSession[];
  activeSupportSession: SupportSession | null;

  // Callbacks
  onCreateTenant: (t: Omit<TenantRecord, "id" | "createdAt" | "complianceBaselineStatus" | "status">) => void;
  onSuspendTenant: (id: string) => void;
  onReactivateTenant: (id: string) => void;
  onToggleUserRole: (id: string) => void;
  onToggleUserStatus: (id: string) => void;
  onProvisionBaseline: (tenantId: string, baselineId: string) => void;
  onStartImpersonation: (tenantId: string, reason: string) => void;
  onEndImpersonation: () => void;
  
  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
}

export default function PlatformRouter({
  activeItem,
  activeWorkspace,
  tenants,
  platformUsers,
  baselines,
  globalEvents,
  supportSessions,
  activeSupportSession,
  onCreateTenant,
  onSuspendTenant,
  onReactivateTenant,
  onToggleUserRole,
  onToggleUserStatus,
  onProvisionBaseline,
  onStartImpersonation,
  onEndImpersonation,
  showToast,
  onPageChange
}: PlatformRouterProps) {

  // Dynamic NavItem lookups for redirections
  const pcTenantsGroup = activeWorkspace.items.find((it) => it.id === "pc_tenants_group");
  const pcTenantsItem = pcTenantsGroup?.children?.find((it) => it.id === "pc_tenants");
  const pcTenantCreateItem = pcTenantsGroup?.children?.find((c) => c.id === "pc_tenant_create");
  
  const pcProvisionItem = pcTenantsGroup?.children?.find((c) => c.id === "pc_provision");
  const pcOnboardingItem: NavItem = {
    id: "pc_onboarding",
    label: "Onboarding & Config",
    module: "M4"
  };
  const pcConfigHistoryItem: NavItem = {
    id: "pc_config_history",
    label: "Config Version History",
    module: "M4"
  };

  const pastSessions = supportSessions.filter(s => s.status !== "Active");

  switch (activeItem.id) {
    case "pc_tenants":
      return (
        <TenantsScreen
          isCreate={false}
          tenants={tenants}
          onCreateTenant={onCreateTenant}
          onSuspendTenant={onSuspendTenant}
          onReactivateTenant={onReactivateTenant}
          showToast={showToast}
          onPageChange={onPageChange}
          createPageItem={pcTenantCreateItem}
          listPageItem={pcTenantsItem}
        />
      );

    case "pc_tenant_create":
      return (
        <TenantsScreen
          isCreate={true}
          tenants={tenants}
          onCreateTenant={onCreateTenant}
          onSuspendTenant={onSuspendTenant}
          onReactivateTenant={onReactivateTenant}
          showToast={showToast}
          onPageChange={onPageChange}
          createPageItem={pcTenantCreateItem}
          listPageItem={pcTenantsItem}
        />
      );

    case "pc_onboarding":
      return (
        <TenantOnboardingScreen
          subpage="overview"
          tenants={tenants}
          baselines={baselines}
          globalEvents={globalEvents}
          onProvisionBaseline={onProvisionBaseline}
          showToast={showToast}
          onPageChange={onPageChange}
          provisionPageItem={pcProvisionItem}
          historyPageItem={pcConfigHistoryItem}
          overviewPageItem={pcOnboardingItem}
        />
      );

    case "pc_provision":
      return (
        <TenantOnboardingScreen
          subpage="provision"
          tenants={tenants}
          baselines={baselines}
          globalEvents={globalEvents}
          onProvisionBaseline={onProvisionBaseline}
          showToast={showToast}
          onPageChange={onPageChange}
          provisionPageItem={pcProvisionItem}
          historyPageItem={pcConfigHistoryItem}
          overviewPageItem={pcOnboardingItem}
        />
      );

    case "pc_config_history":
      return (
        <ConfigVersionHistoryScreen
          isPlatformBaseline={true}
          showToast={showToast}
        />
      );

    case "pc_platform_users":
      return (
        <PlatformUsersScreen
          users={platformUsers}
          onToggleUserRole={onToggleUserRole}
          onToggleUserStatus={onToggleUserStatus}
          showToast={showToast}
        />
      );

    case "pc_global_audit":
      return (
        <GlobalAuditScreen
          events={globalEvents}
          tenants={tenants}
          showToast={showToast}
        />
      );

    case "pc_support":
      return (
        <SupportImpersonationScreen
          tenants={tenants}
          activeSession={activeSupportSession}
          pastSessions={pastSessions}
          onStartImpersonation={onStartImpersonation}
          onEndImpersonation={onEndImpersonation}
          showToast={showToast}
        />
      );

    default:
      return (
        <PlaceholderView
          activeItem={activeItem}
          activeWorkspace={activeWorkspace}
          showToast={showToast}
        />
      );
  }
}
