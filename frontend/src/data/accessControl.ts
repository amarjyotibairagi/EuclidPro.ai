export interface PermissionDefinition {
  id: string;
  name: string;
  description: string;
  category: "Users" | "Compliance" | "Assessments" | "System" | "Reporting";
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  scope: "System" | "Tenant" | "Site" | "Team";
  assignedUsersCount: number;
  isReadOnly?: boolean;
}

export interface RolePermissionMatrix {
  roleId: string;
  permissionIds: string[];
}

export interface ConfigVersionRecord {
  id: string;
  version: string;
  moduleArea: string;
  changedBy: string;
  timestamp: string;
  status: "Active" | "Superseded" | "Draft" | "Rolled Back";
  impact: "Low" | "Medium" | "High";
  description: string;
  affectedRoles: string[];
  affectedModules: string[];
}

export interface LanguagePackRecord {
  id: string;
  name: string;
  locale: string;
  translationStatus: number; // Percentage
  isDefault: boolean;
  isRtl: boolean;
  reviewState: "Verified" | "In Progress" | "Needs Review";
  isEnabled: boolean;
}

// Seed Data
export const initialPermissions: PermissionDefinition[] = [
  { id: "read_users", name: "Read Users", description: "View list of users, profiles, and basic team memberships.", category: "Users" },
  { id: "write_users", name: "Write Users", description: "Create, edit, suspend, and configure users.", category: "Users" },
  { id: "read_compliance", name: "Read Compliance", description: "View training matrix and compliance logs.", category: "Compliance" },
  { id: "write_compliance", name: "Write Compliance", description: "Add competencies, set certification rules, and modify mappings.", category: "Compliance" },
  { id: "read_assessments", name: "Read Assessments", description: "View assessment schedules and templates.", category: "Assessments" },
  { id: "write_assessments", name: "Write Assessments", description: "Schedule, edit, and grade assessments.", category: "Assessments" },
  { id: "read_reports", name: "Read Reports", description: "View generated reports and analytics dashboards.", category: "Reporting" },
  { id: "export_reports", name: "Export Reports", description: "Export report outputs to CSV or PDF.", category: "Reporting" },
  { id: "manage_settings", name: "Manage Settings", description: "Modify tenant branding, integrations, and global security policies.", category: "System" }
];

export const initialRoles: RoleDefinition[] = [
  { id: "PLATFORM_ADMIN", name: "Platform Admin", description: "Cross-tenant global administrator with read/write access to Platform Console configurations.", scope: "System", assignedUsersCount: 3, isReadOnly: true },
  { id: "TENANT_ADMIN", name: "Tenant Admin", description: "Primary administrator for a tenant workspace. Full permissions within the tenant boundary.", scope: "Tenant", assignedUsersCount: 8 },
  { id: "AUTHOR", name: "Author", description: "Content creator. Allowed to construct training modules and assessment templates in the Authoring Studio.", scope: "Tenant", assignedUsersCount: 12 },
  { id: "ASSESSOR_MANAGER", name: "Assessor Manager", description: "Competency evaluator. Authorized to schedule, record, and verify assessment completions.", scope: "Tenant", assignedUsersCount: 15 },
  { id: "LEARNER", name: "Learner", description: "End user. Access to self-service training, dashboard, certificates, and profile details.", scope: "Tenant", assignedUsersCount: 340 }
];

export const initialMatrix: RolePermissionMatrix[] = [
  {
    roleId: "PLATFORM_ADMIN",
    permissionIds: ["read_users", "write_users", "read_compliance", "write_compliance", "read_assessments", "write_assessments", "read_reports", "export_reports", "manage_settings"]
  },
  {
    roleId: "TENANT_ADMIN",
    permissionIds: ["read_users", "write_users", "read_compliance", "write_compliance", "read_assessments", "write_assessments", "read_reports", "export_reports", "manage_settings"]
  },
  {
    roleId: "AUTHOR",
    permissionIds: ["read_users", "read_compliance", "read_assessments", "read_reports"]
  },
  {
    roleId: "ASSESSOR_MANAGER",
    permissionIds: ["read_users", "read_compliance", "read_assessments", "write_assessments", "read_reports", "export_reports"]
  },
  {
    roleId: "LEARNER",
    permissionIds: ["read_compliance", "read_assessments"]
  }
];

export const initialConfigVersions: ConfigVersionRecord[] = [
  {
    id: "ver-1",
    version: "1.4.2",
    moduleArea: "Compliance Rules",
    changedBy: "PLATFORM ADMIN 001",
    timestamp: "2026-06-05 16:45",
    status: "Active",
    impact: "High",
    description: "Updated grid-safety competency renewal duration from 365 to 180 days.",
    affectedRoles: ["LEARNER", "ASSESSOR_MANAGER"],
    affectedModules: ["Compliance Matrix", "Scheduled Assessments"]
  },
  {
    id: "ver-2",
    version: "1.4.1",
    moduleArea: "Security Settings",
    changedBy: "SUPPORT AGENT 001",
    timestamp: "2026-06-03 10:12",
    status: "Superseded",
    impact: "Medium",
    description: "Modified default password policy parameters. Increased minimum length to 12 characters.",
    affectedRoles: ["PLATFORM_ADMIN", "TENANT_ADMIN", "AUTHOR", "ASSESSOR_MANAGER", "LEARNER"],
    affectedModules: ["Authentication", "System Access"]
  },
  {
    id: "ver-3",
    version: "1.4.0",
    moduleArea: "Notification Routing",
    changedBy: "PLATFORM ADMIN 001",
    timestamp: "2026-05-28 14:30",
    status: "Active",
    impact: "Low",
    description: "Enabled automatic SMS notification alerts for critical compliance certification expirations.",
    affectedRoles: ["TENANT_ADMIN", "LEARNER"],
    affectedModules: ["Notifications Rules", "System Preferences"]
  },
  {
    id: "ver-4",
    version: "1.3.9",
    moduleArea: "Assessment Thresholds",
    changedBy: "SUPPORT AGENT 001",
    timestamp: "2026-05-15 09:20",
    status: "Rolled Back",
    impact: "High",
    description: "Attempted to raise the passing score on high-risk module evaluations to 95%. Rolled back due to high failure rates.",
    affectedRoles: ["LEARNER", "ASSESSOR_MANAGER"],
    affectedModules: ["Assessments", "Certificates"]
  }
];

export const initialLanguages: LanguagePackRecord[] = [
  {
    id: "lang-1",
    name: "English (United States)",
    locale: "en-US",
    translationStatus: 100,
    isDefault: true,
    isRtl: false,
    reviewState: "Verified",
    isEnabled: true
  },
  {
    id: "lang-2",
    name: "Spanish (Spain)",
    locale: "es-ES",
    translationStatus: 94,
    isDefault: false,
    isRtl: false,
    reviewState: "Verified",
    isEnabled: true
  },
  {
    id: "lang-3",
    name: "Arabic (Saudi Arabia)",
    locale: "ar-SA",
    translationStatus: 85,
    isDefault: false,
    isRtl: true,
    reviewState: "In Progress",
    isEnabled: true
  },
  {
    id: "lang-4",
    name: "German (Germany)",
    locale: "de-DE",
    translationStatus: 91,
    isDefault: false,
    isRtl: false,
    reviewState: "Verified",
    isEnabled: false
  },
  {
    id: "lang-5",
    name: "French (France)",
    locale: "fr-FR",
    translationStatus: 72,
    isDefault: false,
    isRtl: false,
    reviewState: "Needs Review",
    isEnabled: false
  }
];
