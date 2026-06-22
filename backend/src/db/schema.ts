import { pgTable, text, integer, boolean, index } from "drizzle-orm/pg-core";

// 1. Tenants
export const tenants = pgTable("tenants", {
  id: text("id").primaryKey(), // e.g. "ten_..."
  name: text("name").notNull(),
  industry: text("industry").notNull(),
  slug: text("slug").notNull().unique(),
  status: text("status").notNull().default("Onboarding"),
  complianceBaselineStatus: text("compliance_baseline_status").notNull().default("None"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at"),
});

// 2. Platform Users
export const platformUsers = pgTable("platform_users", {
  id: text("id").primaryKey(), // e.g. "plt_..."
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(), // PLATFORM_ADMIN, SUPPORT_AGENT
  status: text("status").notNull().default("Active"),
  createdAt: text("created_at").notNull(),
});

// 3. Users (Tenant scoped)
export const users = pgTable("users", {
  id: text("id").primaryKey(), // e.g. "usr_..."
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  employeeId: text("employee_id").notNull(),
  status: text("status").notNull().default("Active"),
  role: text("role").notNull().default("Learner"),
  siteId: text("site_id"),
  jobRoleId: text("job_role_id"),
  teamId: text("team_id"),
  workAreaId: text("work_area_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at"),
}, (table) => [
  index("users_tenant_idx").on(table.tenantId),
  index("users_status_idx").on(table.status),
]);

// 4. Teams (Tenant scoped)
export const teams = pgTable("teams", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("teams_tenant_idx").on(table.tenantId),
]);

// 5. Job Roles (Tenant scoped)
export const jobRoles = pgTable("job_roles", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  code: text("code"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("job_roles_tenant_idx").on(table.tenantId),
]);

// 6. Sites (Tenant scoped)
export const sites = pgTable("sites", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  location: text("location"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("sites_tenant_idx").on(table.tenantId),
]);

// 7. Work Areas (Tenant scoped)
export const workAreas = pgTable("work_areas", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("work_areas_tenant_idx").on(table.tenantId),
]);

// 8. Competencies (Tenant scoped)
export const competencies = pgTable("competencies", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  level: text("level").notNull().default("Core"),
  status: text("status").notNull().default("Active"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("competencies_tenant_idx").on(table.tenantId),
]);

// 9. Certification Rules (Tenant scoped)
export const certificationRules = pgTable("certification_rules", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  validityDays: integer("validity_days").notNull(),
  requiredScore: integer("required_score").notNull().default(80),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("certification_rules_tenant_idx").on(table.tenantId),
]);

// 10. Competency Mappings (Tenant scoped)
export const competencyMappings = pgTable("competency_mappings", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  jobRoleId: text("job_role_id").notNull(),
  competencyId: text("competency_id").notNull(),
  isRequired: boolean("is_required").notNull().default(true),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("competency_mappings_tenant_idx").on(table.tenantId),
]);

// 11. Compliance Records (Tenant scoped)
export const complianceRecords = pgTable("compliance_records", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  userId: text("user_id").notNull(),
  competencyId: text("competency_id").notNull(),
  status: text("status").notNull(), // Compliant, Lapsed, Pending
  lastAssessed: text("last_assessed"),
  nextDue: text("next_due"),
  score: integer("score"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("compliance_records_tenant_idx").on(table.tenantId),
  index("compliance_records_user_idx").on(table.userId),
]);

// 12. Training Modules (Tenant scoped)
export const trainingModules = pgTable("training_modules", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("DRAFT"), // DRAFT, PUBLISHED, ARCHIVED
  category: text("category").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(15),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("training_modules_tenant_idx").on(table.tenantId),
  index("training_modules_status_idx").on(table.status),
]);

// 12A. Generated Module Blueprints (Tenant scoped, MVP orchestrator output)
export const moduleBlueprints = pgTable("module_blueprints", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  createdByUserId: text("created_by_user_id"),
  title: text("title").notNull(),
  inputJson: text("input_json").notNull(),
  blueprintJson: text("blueprint_json").notNull(),
  aiProvider: text("ai_provider").notNull(),
  aiModel: text("ai_model").notNull(),
  status: text("status").notNull().default("Generated"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("module_blueprints_tenant_idx").on(table.tenantId),
  index("module_blueprints_created_idx").on(table.createdAt),
]);

// 12B. Generated Slide Blueprints (Tenant scoped, Stage 02 orchestrator output)
export const slideBlueprints = pgTable("slide_blueprints", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  moduleBlueprintId: text("module_blueprint_id").notNull(),
  createdByUserId: text("created_by_user_id"),
  status: text("status").notNull().default("GENERATING"),
  slidesJson: text("slides_json"),
  totalSlideCount: integer("total_slide_count"),
  rejectionNotes: text("rejection_notes"),
  failureMessage: text("failure_message"),
  aiProvider: text("ai_provider").notNull(),
  aiModel: text("ai_model").notNull(),
  generationCount: integer("generation_count").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  index("slide_blueprints_tenant_idx").on(table.tenantId),
  index("slide_blueprints_module_blueprint_idx").on(table.moduleBlueprintId),
  index("slide_blueprints_status_idx").on(table.status),
]);

// 12C. Generated Slide Runtimes (Tenant scoped, Stage 03 orchestrator output)
export const slideRuntimes = pgTable("slide_runtimes", {
  id: text("id").primaryKey(), // references slide_runtimes row sr_...
  tenantId: text("tenant_id").notNull(),
  slideBlueprintId: text("slide_blueprint_id").notNull(),
  status: text("status").notNull().default("GENERATING"), // GENERATING, PENDING_REVIEW, APPROVED, FAILED
  slidesJson: text("slides_json"), // Fully hydrated learner-facing runtime slides (SlideRuntimeJSON array)
  failureMessage: text("failure_message"),
  runtimeVersion: text("runtime_version").notNull().default("1.0.0"),
  generatedAt: text("generated_at"),
  generationModel: text("generation_model"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  index("slide_runtimes_tenant_idx").on(table.tenantId),
  index("slide_runtimes_blueprint_idx").on(table.slideBlueprintId),
  index("slide_runtimes_status_idx").on(table.status),
]);

// 13. Module Slides (Tenant scoped)
export const moduleSlides = pgTable("module_slides", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  moduleId: text("module_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  orderIndex: integer("order_index").notNull(),
}, (table) => [
  index("module_slides_tenant_idx").on(table.tenantId),
  index("module_slides_module_idx").on(table.moduleId),
]);

// 14. Module Questions (Tenant scoped)
export const moduleQuestions = pgTable("module_questions", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  moduleId: text("module_id").notNull(),
  questionText: text("question_text").notNull(),
  optionsJson: text("options_json").notNull(), // JSON array of options
  correctOptionIndex: integer("correct_option_index").notNull(),
}, (table) => [
  index("module_questions_tenant_idx").on(table.tenantId),
  index("module_questions_module_idx").on(table.moduleId),
]);

// 15. Assessment Templates (Tenant scoped)
export const assessmentTemplates = pgTable("assessment_templates", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  moduleId: text("module_id"),
  passPercentage: integer("pass_percentage").notNull().default(80),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("assessment_templates_tenant_idx").on(table.tenantId),
]);

// 16. Scheduled Assessments (Tenant scoped)
export const scheduledAssessments = pgTable("scheduled_assessments", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  templateId: text("template_id").notNull(),
  userId: text("user_id").notNull(),
  reviewerId: text("reviewer_id"),
  scheduledDate: text("scheduled_date").notNull(),
  status: text("status").notNull().default("Scheduled"), // Scheduled, Completed, Cancelled
  score: integer("score"),
  feedback: text("feedback"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("scheduled_assessments_tenant_idx").on(table.tenantId),
  index("scheduled_assessments_user_idx").on(table.userId),
]);

// 17. Reviewers (Tenant scoped)
export const reviewers = pgTable("reviewers", {
  id: text("id").primaryKey(), // references users.id
  tenantId: text("tenant_id").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  activeAssignmentsCount: integer("active_assignments_count").notNull().default(0),
}, (table) => [
  index("reviewers_tenant_idx").on(table.tenantId),
]);

// 18. Issued Certificates (Tenant scoped)
export const issuedCertificates = pgTable("issued_certificates", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  userId: text("user_id").notNull(),
  competencyId: text("competency_id").notNull(),
  ruleId: text("rule_id").notNull(),
  status: text("status").notNull().default("Active"), // Active, Expired, Revoked
  issueDate: text("issue_date").notNull(),
  expiryDate: text("expiry_date").notNull(),
  revocationReason: text("revocation_reason"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("issued_certificates_tenant_idx").on(table.tenantId),
  index("issued_certificates_user_idx").on(table.userId),
]);

// 19. Report Runs (Tenant scoped)
export const reportRuns = pgTable("report_runs", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  templateId: text("template_id").notNull(),
  name: text("name").notNull(),
  format: text("format").notNull(), // PDF, CSV
  status: text("status").notNull().default("Completed"), // Pending, Completed, Failed
  generatedAt: text("generated_at").notNull(),
  url: text("url"),
  filtersJson: text("filters_json"),
}, (table) => [
  index("report_runs_tenant_idx").on(table.tenantId),
]);

// 20. Notification Records (Tenant scoped)
export const notificationRecords = pgTable("notification_records", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  category: text("category").notNull(), // Compliance, Assessment, Certificate, Report, System
  priority: text("priority").notNull().default("Normal"), // Low, Normal, High, Critical
  status: text("status").notNull().default("Unread"), // Unread, Read, Archived
  actionUrl: text("action_url"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("notification_records_tenant_idx").on(table.tenantId),
  index("notification_records_user_idx").on(table.userId),
]);

// 21. Notification Rules (Tenant scoped)
export const notificationRules = pgTable("notification_rules", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  triggerType: text("trigger_type").notNull(),
  channel: text("channel").notNull(), // In-App, Email, SMS
  enabled: boolean("enabled").notNull().default(true),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("notification_rules_tenant_idx").on(table.tenantId),
]);

// 22. Audit Events
export const auditEvents = pgTable("audit_events", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id"), // Can be null for platform level
  userId: text("user_id"),
  actorName: text("actor_name").notNull(),
  action: text("action").notNull(),
  details: text("details").notNull(),
  category: text("category").notNull(), // Compliance, Security, Training, Administrative
  severity: text("severity").notNull().default("Info"), // Info, Warning, Critical
  timestamp: text("timestamp").notNull(),
}, (table) => [
  index("audit_events_tenant_idx").on(table.tenantId),
]);

// 23. Tenant Settings (Tenant scoped)
export const tenantSettings = pgTable("tenant_settings", {
  id: text("id").primaryKey(), // references tenants.id
  tenantId: text("tenant_id").notNull(),
  organizationName: text("organization_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  sessionTimeoutMinutes: integer("session_timeout_minutes").notNull().default(30),
  requireMfa: boolean("require_mfa").notNull().default(false),
  passwordComplexity: text("password_complexity").notNull().default("Medium"),
  allowedIpRanges: text("allowed_ip_ranges"),
  updatedAt: text("updated_at"),
}, (table) => [
  index("tenant_settings_tenant_idx").on(table.tenantId),
]);

// 24. Integration Configs (Tenant scoped)
export const integrationConfigs = pgTable("integration_configs", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  systemName: text("system_name").notNull(),
  type: text("type").notNull(), // HRIS, LMS, Identity
  status: text("status").notNull().default("Disconnected"), // Connected, Disconnected, Error
  syncInterval: text("sync_interval"),
  lastSync: text("last_sync"),
  configJson: text("config_json"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("integration_configs_tenant_idx").on(table.tenantId),
]);

// 25. Outbox Events
export const outboxEvents = pgTable("outbox_events", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id"),
  eventType: text("event_type").notNull(),
  payloadJson: text("payload_json").notNull(),
  status: text("status").notNull().default("Pending"), // Pending, Processed, Failed
  occurredAt: text("occurred_at").notNull(),
  processedAt: text("processed_at"),
});

// 26. Development Login Accounts (Development-only)
// This table is for development only and must be replaced by real auth before production.
export const devLoginAccounts = pgTable("dev_login_accounts", {
  id: text("id").primaryKey(),
  loginId: text("login_id").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull(),
  tenantId: text("tenant_id"),
  userId: text("user_id"),
  workspacesJson: text("workspaces_json").notNull(),
  defaultWorkspace: text("default_workspace").notNull(),
  defaultPage: text("default_page").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: text("created_at").notNull(),
});
