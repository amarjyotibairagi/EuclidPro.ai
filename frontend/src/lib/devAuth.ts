export interface DevAccount {
  loginId: string;
  displayName: string;
  role: string;
  tenantId: string | null;
  userId: string | null;
  workspaces: string[];
  defaultWorkspace: string;
  defaultPage: string;
}

export const devAccounts: DevAccount[] = [
  {
    loginId: "platform.admin",
    displayName: "PLATFORM ADMIN 001",
    role: "PLATFORM_ADMIN",
    tenantId: null,
    userId: "plt-1",
    workspaces: ["platform_console"],
    defaultWorkspace: "platform_console",
    defaultPage: "pc_tenants"
  },
  {
    loginId: "demo.admin",
    displayName: "TENANT ADMIN 001",
    role: "TENANT_ADMIN",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-1",
    workspaces: ["admin_workspace", "manager_view", "learner_app"],
    defaultWorkspace: "admin_workspace",
    defaultPage: "ad_dashboard"
  },
  {
    loginId: "demo.manager",
    displayName: "TENANT MANAGER 001",
    role: "ASSESSOR_MANAGER",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-11",
    workspaces: ["manager_view", "learner_app"],
    defaultWorkspace: "manager_view",
    defaultPage: "mg_dashboard"
  },
  {
    loginId: "demo.trainee",
    displayName: "TRAINEE 001",
    role: "LEARNER",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-26",
    workspaces: ["learner_app"],
    defaultWorkspace: "learner_app",
    defaultPage: "ln_dashboard"
  },
  {
    loginId: "tenant.admin",
    displayName: "TENANT ADMIN 002",
    role: "TENANT_ADMIN",
    tenantId: "ten-1",
    userId: "usr-admin",
    workspaces: ["admin_workspace", "manager_view", "learner_app"],
    defaultWorkspace: "admin_workspace",
    defaultPage: "ad_dashboard"
  },
  {
    loginId: "content.author",
    displayName: "CONTENT AUTHOR 001",
    role: "AUTHOR",
    tenantId: "ten-1",
    userId: "usr-author",
    workspaces: ["learner_app"],
    defaultWorkspace: "learner_app",
    defaultPage: "courses"
  },
  {
    loginId: "review.manager",
    displayName: "TENANT MANAGER 002",
    role: "ASSESSOR_MANAGER",
    tenantId: "ten-1",
    userId: "usr-2",
    workspaces: ["manager_view", "learner_app"],
    defaultWorkspace: "manager_view",
    defaultPage: "mg_dashboard"
  },
  {
    loginId: "learner.user",
    displayName: "TRAINEE 002",
    role: "LEARNER",
    tenantId: "ten-1",
    userId: "usr-1",
    workspaces: ["learner_app"],
    defaultWorkspace: "learner_app",
    defaultPage: "ln_dashboard"
  },
  {
    loginId: "support.agent",
    displayName: "SUPPORT AGENT 001",
    role: "SUPPORT_AGENT",
    tenantId: null,
    userId: "plt-2",
    workspaces: ["platform_console"],
    defaultWorkspace: "platform_console",
    defaultPage: "pc_support"
  }
];

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const rawVal = parts.pop()?.split(";").shift();
    return rawVal ? decodeURIComponent(rawVal) : null;
  }
  return null;
}

export function setCookie(name: string, value: string, maxAgeSeconds = 86400) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

export function eraseCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}
