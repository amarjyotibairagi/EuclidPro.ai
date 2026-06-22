import { useState, useCallback, useRef, useEffect } from "react";
import {
  initialTenants,
  initialPlatformUsers,
  initialBaselines,
  initialGlobalEvents,
  initialSupportSessions,
  TenantRecord,
  PlatformUserRecord,
  TenantProvisioningBaseline,
  SupportSession,
  GlobalAuditEvent
} from "../data/platform";
import { createMockId } from "../utils/id";
import { formatDateTimeForActivity, todayIsoDate } from "../utils/date";

export function usePlatformData(showToast: (type: "success" | "warning" | "error" | "info", message: string) => void) {
  const [tenants, setTenants] = useState<TenantRecord[]>(initialTenants);
  const [platformUsers, setPlatformUsers] = useState<PlatformUserRecord[]>(initialPlatformUsers);
  const [baselines] = useState<TenantProvisioningBaseline[]>(initialBaselines);
  const [globalEvents, setGlobalEvents] = useState<GlobalAuditEvent[]>(initialGlobalEvents);
  const [supportSessions, setSupportSessions] = useState<SupportSession[]>(initialSupportSessions);
  const [activeSupportSession, setActiveSupportSession] = useState<SupportSession | null>(null);

  // Keep references to prevent stale closures and stabilize handlers
  const tenantsRef = useRef(tenants);
  const platformUsersRef = useRef(platformUsers);
  const activeSupportSessionRef = useRef(activeSupportSession);

  useEffect(() => {
    tenantsRef.current = tenants;
  }, [tenants]);

  useEffect(() => {
    platformUsersRef.current = platformUsers;
  }, [platformUsers]);

  useEffect(() => {
    activeSupportSessionRef.current = activeSupportSession;
  }, [activeSupportSession]);

  const handleCreateTenant = useCallback((t: Omit<TenantRecord, "id" | "createdAt" | "complianceBaselineStatus" | "status">) => {
    const newId = createMockId("ten");
    const newTenant: TenantRecord = {
      ...t,
      id: newId,
      createdAt: todayIsoDate(),
      status: "Onboarding",
      complianceBaselineStatus: "None"
    };
    setTenants((prev) => [...prev, newTenant]);
    
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId: newId,
      actorName: "PLATFORM ADMIN 001",
      action: "Tenant Created",
      details: `Registered new tenant workspace: ${t.name} (industry: ${t.industry}).`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("success", `Successfully created tenant workspace: ${t.name}`);
  }, [showToast]);

  const handleSuspendTenant = useCallback((id: string) => {
    setTenants((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Suspended" } : t))
    );
    const tenant = tenantsRef.current.find((t) => t.id === id);
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId: id,
      actorName: "PLATFORM ADMIN 001",
      action: "Tenant Suspended",
      details: `Suspended operations for tenant: ${tenant?.name || id}.`,
      severity: "Warning"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("warning", `Suspended operations for tenant: ${tenant?.name || id}`);
  }, [showToast]);

  const handleReactivateTenant = useCallback((id: string) => {
    setTenants((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Active" } : t))
    );
    const tenant = tenantsRef.current.find((t) => t.id === id);
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId: id,
      actorName: "PLATFORM ADMIN 001",
      action: "Tenant Reactivated",
      details: `Reactivated operations for tenant: ${tenant?.name || id}.`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("success", `Reactivated operations for tenant: ${tenant?.name || id}`);
  }, [showToast]);

  const handleToggleUserRole = useCallback((id: string) => {
    setPlatformUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextRole = u.role === "PLATFORM_ADMIN" ? "SUPPORT_AGENT" as const : "PLATFORM_ADMIN" as const;
          return { ...u, role: nextRole };
        }
        return u;
      })
    );
    const user = platformUsersRef.current.find((u) => u.id === id);
    const nextRole = user?.role === "PLATFORM_ADMIN" ? "SUPPORT_AGENT" : "PLATFORM_ADMIN";
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      actorName: "PLATFORM ADMIN 001",
      action: "Modify Platform User",
      details: `Updated platform user role for ${user?.name || id} to ${nextRole}.`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
  }, []);

  const handleToggleUserStatus = useCallback((id: string) => {
    setPlatformUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextStatus = u.status === "Active" ? "Inactive" as const : "Active" as const;
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
    const user = platformUsersRef.current.find((u) => u.id === id);
    const nextStatus = user?.status === "Active" ? "Inactive" : "Active";
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      actorName: "PLATFORM ADMIN 001",
      action: "Modify Platform User",
      details: `Toggled platform user status for ${user?.name || id} to ${nextStatus}.`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
  }, []);

  const handleProvisionBaseline = useCallback((tenantId: string, baselineId: string) => {
    const baseline = baselines.find((b) => b.id === baselineId);
    setTenants((prev) =>
      prev.map((t) =>
        t.id === tenantId
          ? {
              ...t,
              complianceBaselineStatus: "Provisioned" as const,
              status: t.status === "Onboarding" ? "Active" as const : t.status
            }
          : t
      )
    );
    
    const tenant = tenantsRef.current.find((t) => t.id === tenantId);
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId,
      actorName: "PLATFORM ADMIN 001",
      action: "Provision Baseline",
      details: `Successfully deployed compliance baseline ${baseline?.name || baselineId} (${baseline?.version}) to tenant: ${tenant?.name || tenantId}.`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("success", `Baseline config ${baseline?.version} deployed to ${tenant?.name || tenantId}`);
  }, [baselines, showToast]);

  const handleStartImpersonation = useCallback((tenantId: string, reason: string) => {
    const tenant = tenantsRef.current.find((t) => t.id === tenantId);
    const newSession: SupportSession = {
      id: createMockId("ses"),
      agentId: "plt-1",
      tenantId,
      reason,
      startedAt: formatDateTimeForActivity(),
      status: "Active"
    };
    setSupportSessions((prev) => [newSession, ...prev]);
    setActiveSupportSession(newSession);

    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId,
      actorName: "PLATFORM ADMIN 001",
      action: "Start Impersonation",
      details: `Started support impersonation session for tenant ${tenant?.name || tenantId} with reason: ${reason}`,
      severity: "Critical"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("warning", `Support Impersonation session active for ${tenant?.name || tenantId}`);
  }, [showToast]);

  const handleEndImpersonation = useCallback(() => {
    const session = activeSupportSessionRef.current;
    if (!session) return;
    setSupportSessions((prev) =>
      prev.map((s) =>
        s.id === session.id
          ? {
              ...s,
              status: "Completed" as const,
              endedAt: formatDateTimeForActivity()
            }
          : s
      )
    );
    setActiveSupportSession(null);

    const tenant = tenantsRef.current.find((t) => t.id === session.tenantId);
    const newEvent: GlobalAuditEvent = {
      id: createMockId("gev"),
      timestamp: formatDateTimeForActivity(),
      tenantId: session.tenantId,
      actorName: "PLATFORM ADMIN 001",
      action: "End Impersonation",
      details: `Ended support impersonation session for tenant ${tenant?.name || session.tenantId}.`,
      severity: "Info"
    };
    setGlobalEvents((prev) => [newEvent, ...prev]);
    showToast("success", `Support Impersonation session completed`);
  }, [showToast]);

  return {
    tenants,
    platformUsers,
    baselines,
    globalEvents,
    supportSessions,
    activeSupportSession,
    setTenants,
    setPlatformUsers,
    setGlobalEvents,
    setSupportSessions,
    setActiveSupportSession,
    handleCreateTenant,
    handleSuspendTenant,
    handleReactivateTenant,
    handleToggleUserRole,
    handleToggleUserStatus,
    handleProvisionBaseline,
    handleStartImpersonation,
    handleEndImpersonation
  };
}
