export interface TenantRecord {
  id: string;
  name: string;
  industry: string;
  status: "Active" | "Suspended" | "Onboarding";
  createdAt: string;
  primaryLocale: string;
  adminEmail: string;
  complianceBaselineStatus: "Provisioned" | "Pending" | "None";
}

export interface PlatformUserRecord {
  id: string;
  name: string;
  email: string;
  role: "PLATFORM_ADMIN" | "SUPPORT_AGENT";
  status: "Active" | "Inactive";
  lastActive: string;
}

export interface TenantProvisioningBaseline {
  id: string;
  name: string;
  version: string;
  description: string;
  status: "Draft" | "Published" | "Archived";
  createdAt: string;
}

export interface SupportSession {
  id: string;
  agentId: string;
  tenantId: string;
  reason: string;
  startedAt: string;
  endedAt?: string;
  status: "Active" | "Completed";
}

export interface GlobalAuditEvent {
  id: string;
  timestamp: string;
  tenantId?: string;
  actorName: string;
  action: string;
  details: string;
  severity: "Info" | "Warning" | "Critical";
}

export const initialTenants: TenantRecord[] = [
  {
    id: "ten-1",
    name: "Euclid Global Operations",
    industry: "Energy & Infrastructure",
    status: "Active",
    createdAt: "2026-01-15",
    primaryLocale: "en-US",
    adminEmail: "admin@euclidpro.local",
    complianceBaselineStatus: "Provisioned"
  },
  {
    id: "ten-2",
    name: "Apex Infrastructure Partners",
    industry: "Heavy Construction",
    status: "Onboarding",
    createdAt: "2026-05-10",
    primaryLocale: "en-GB",
    adminEmail: "compliance@apexinfra.local",
    complianceBaselineStatus: "Pending"
  },
  {
    id: "ten-3",
    name: "Veloce Technical Operations",
    industry: "Telecommunications & Grid Services",
    status: "Suspended",
    createdAt: "2025-08-22",
    primaryLocale: "en-US",
    adminEmail: "ops-lead@veloceops.local",
    complianceBaselineStatus: "None"
  }
];

export const initialPlatformUsers: PlatformUserRecord[] = [
  {
    id: "plt-1",
    name: "PLATFORM ADMIN 001",
    email: "platform.admin.001@euclidpro.local",
    role: "PLATFORM_ADMIN",
    status: "Active",
    lastActive: "2026-06-06 09:30"
  },
  {
    id: "plt-2",
    name: "SUPPORT AGENT 001",
    email: "support.agent.001@euclidpro.local",
    role: "SUPPORT_AGENT",
    status: "Active",
    lastActive: "2026-06-06 08:45"
  },
  {
    id: "plt-3",
    name: "SUPPORT AGENT 002",
    email: "support.agent.002@euclidpro.local",
    role: "SUPPORT_AGENT",
    status: "Inactive",
    lastActive: "2026-05-28 17:15"
  }
];

export const initialBaselines: TenantProvisioningBaseline[] = [
  {
    id: "base-1",
    name: "Standard Safety & Operations Baseline",
    version: "v1.0.0",
    description: "Core compliance rules, basic safety competencies, and default role hierarchies.",
    status: "Published",
    createdAt: "2026-01-02"
  },
  {
    id: "base-2",
    name: "High-Risk Operations Extension",
    version: "v1.1.0",
    description: "Enhanced certification structures for electrical, grid, and scaffolding authorizations.",
    status: "Published",
    createdAt: "2026-03-15"
  },
  {
    id: "base-3",
    name: "Platform Security Update Bundle",
    version: "v1.2.0-rc1",
    description: "Security check policies, MFA guidelines updates, and password rotation schedules.",
    status: "Draft",
    createdAt: "2026-06-01"
  }
];

export const initialGlobalEvents: GlobalAuditEvent[] = [
  {
    id: "gev-1",
    timestamp: "2026-06-06 09:12",
    tenantId: "ten-2",
    actorName: "PLATFORM ADMIN 001",
    action: "Provision Baseline",
    details: "Initiated High-Risk Operations Extension baseline installation on Apex Infrastructure Partners.",
    severity: "Info"
  },
  {
    id: "gev-2",
    timestamp: "2026-06-05 14:22",
    tenantId: "ten-3",
    actorName: "SUPPORT AGENT 001",
    action: "Tenant Suspended",
    details: "Suspended Veloce Technical Operations due to non-payment grace period expiry.",
    severity: "Warning"
  },
  {
    id: "gev-3",
    timestamp: "2026-06-04 11:05",
    actorName: "PLATFORM ADMIN 001",
    action: "Modify Platform User",
    details: "Deactivated platform user account for SUPPORT AGENT 002.",
    severity: "Info"
  },
  {
    id: "gev-4",
    timestamp: "2026-06-02 16:40",
    tenantId: "ten-1",
    actorName: "PLATFORM ADMIN 001",
    action: "SSO Config Enabled",
    details: "Approved Active Directory SSO configuration change for Euclid Global Operations.",
    severity: "Critical"
  }
];

export const initialSupportSessions: SupportSession[] = [
  {
    id: "ses-1",
    agentId: "plt-2",
    tenantId: "ten-1",
    reason: "Assisting with SSO certificate renewal debugging",
    startedAt: "2026-06-06 08:30",
    endedAt: "2026-06-06 08:45",
    status: "Completed"
  }
];
