import { z } from "zod";

// Tenant schemas
export const createTenantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  industry: z.string().min(1, "Industry is required"),
  slug: z.string().min(1, "Slug is required"),
  status: z.string().optional(),
  complianceBaselineStatus: z.string().optional(),
  createdAt: z.string().optional(),
});

export const updateTenantSchema = z.object({
  name: z.string().optional(),
  industry: z.string().optional(),
  slug: z.string().optional(),
  status: z.string().optional(),
  complianceBaselineStatus: z.string().optional(),
});

// User schemas
export const createUserSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  employeeId: z.string().min(1, "Employee ID is required"),
  status: z.string().optional(),
  role: z.string().optional(),
  siteId: z.string().optional().nullable(),
  jobRoleId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  workAreaId: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Invalid email format").optional(),
  employeeId: z.string().optional(),
  status: z.string().optional(),
  role: z.string().optional(),
  siteId: z.string().optional().nullable(),
  jobRoleId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  workAreaId: z.string().optional().nullable(),
});

// Team schemas
export const createTeamSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateTeamSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
});

// Job Role schemas
export const createJobRoleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  code: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateJobRoleSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
  code: z.string().optional().nullable(),
});

// Site schemas
export const createSiteSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  location: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateSiteSchema = z.object({
  name: z.string().optional(),
  location: z.string().optional().nullable(),
});

// Work Area schemas
export const createWorkAreaSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateWorkAreaSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
});

// Competency schemas
export const createCompetencySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  category: z.string().min(1, "Category is required"),
  level: z.string().optional(),
  status: z.string().optional(),
  createdAt: z.string().optional(),
});

export const updateCompetencySchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
  category: z.string().optional(),
  level: z.string().optional(),
  status: z.string().optional(),
});

// Certification Rule schemas
export const createRuleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  validityDays: z.number().int().positive("Validity days must be positive"),
  requiredScore: z.number().int().min(0).max(100).optional(),
  createdAt: z.string().optional(),
});

export const updateRuleSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
  validityDays: z.number().int().positive().optional(),
  requiredScore: z.number().int().min(0).max(100).optional(),
});

// Competency Mapping schemas
export const createMappingSchema = z.object({
  id: z.string().optional(),
  jobRoleId: z.string().min(1, "Job Role ID is required"),
  competencyId: z.string().min(1, "Competency ID is required"),
  isRequired: z.boolean().optional(),
  createdAt: z.string().optional(),
});

export const updateMappingSchema = z.object({
  jobRoleId: z.string().optional(),
  competencyId: z.string().optional(),
  isRequired: z.boolean().optional(),
});

// Compliance Record schemas
export const createComplianceRecordSchema = z.object({
  id: z.string().optional(),
  userId: z.string().min(1, "User ID is required"),
  competencyId: z.string().min(1, "Competency ID is required"),
  status: z.string().min(1, "Status is required"),
  lastAssessed: z.string().optional().nullable(),
  nextDue: z.string().optional().nullable(),
  score: z.number().int().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateComplianceRecordSchema = z.object({
  userId: z.string().optional(),
  competencyId: z.string().optional(),
  status: z.string().optional(),
  lastAssessed: z.string().optional().nullable(),
  nextDue: z.string().optional().nullable(),
  score: z.number().int().optional().nullable(),
});

// Module schemas
export const createModuleSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  durationMinutes: z.number().int().positive().optional(),
  createdAt: z.string().optional(),
});

export const updateModuleSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
  category: z.string().optional(),
  durationMinutes: z.number().int().positive().optional(),
});

// Module Orchestrator MVP schema
export const generateModuleBlueprintSchema = z.object({
  title: z.string().trim().min(1, "Course name is required").max(120, "Course name must be 120 characters or less"),
  targetCompetencyIds: z
    .array(z.string().trim().min(1, "Competency ID cannot be empty"))
    .max(10, "Select no more than 10 competencies")
    .optional()
    .default([]),
  jurisdiction: z.string().trim().max(80, "Jurisdiction must be 80 characters or less").optional(),
  industry: z.string().trim().max(100, "Industry must be 100 characters or less").optional(),
  targetAudience: z.string().trim().max(160).optional(),
  operationalArea: z.string().trim().max(160).optional(),
  complexityLevel: z.enum(["Foundation", "Intermediate", "Advanced", "Expert"]).optional().default("Foundation"),
  trainingObjective: z.string().trim().max(300, "Training objective must be 300 characters or less").optional(),
  orgRequirements: z.string().trim().max(800, "Organization requirements must be 800 characters or less").optional(),
  creatorInstructions: z.string().trim().max(1200, "Creator instructions must be 1200 characters or less").optional(),
  referenceMaterial: z.string().trim().max(6000, "Reference material must be 6000 characters or less").optional(),
  estimatedDurationMinutes: z.number().int().min(10).max(180).optional(),
});

// Slide Orchestrator Stage 02 schemas
export const initiateSlideBlueprintSchema = z.object({
  moduleBlueprintId: z.string().trim().min(1, "Module blueprint ID is required").max(120),
  onlyTopicIds: z.array(z.string().trim()).optional(),
});

export const slideBlueprintEditSchema = z.object({
  slideId: z.string().trim().min(1, "Slide ID is required").max(100),
  title: z.string().trim().min(1, "Slide title is required").max(80),
  learningPoint: z.string().trim().min(1, "Learning point is required").max(240),
  contentIntent: z.string().trim().min(1, "Content intent is required").max(320),
  learningImportance: z.enum(["critical", "high", "medium", "low"]),
});

export const approveSlideBlueprintSchema = z.object({
  edits: z.array(slideBlueprintEditSchema).optional().default([]),
});

export const rejectSlideBlueprintSchema = z.object({
  rejectionNotes: z.string().trim().min(1, "Rejection notes are required").max(1200),
});

// Scheduled Assessment schemas
export const createScheduledAssessmentSchema = z.object({
  id: z.string().optional(),
  templateId: z.string().min(1, "Template ID is required"),
  userId: z.string().min(1, "User ID is required"),
  reviewerId: z.string().optional().nullable(),
  scheduledDate: z.string().min(1, "Scheduled Date is required"),
  status: z.string().optional(),
  score: z.number().int().optional().nullable(),
  feedback: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateScheduledAssessmentSchema = z.object({
  templateId: z.string().optional(),
  userId: z.string().optional(),
  reviewerId: z.string().optional().nullable(),
  scheduledDate: z.string().optional(),
  status: z.string().optional(),
  score: z.number().int().optional().nullable(),
  feedback: z.string().optional().nullable(),
});

// Certificate schemas
export const createCertificateSchema = z.object({
  id: z.string().optional(),
  userId: z.string().min(1, "User ID is required"),
  competencyId: z.string().min(1, "Competency ID is required"),
  ruleId: z.string().min(1, "Rule ID is required"),
  status: z.string().optional(),
  issueDate: z.string().min(1, "Issue Date is required"),
  expiryDate: z.string().min(1, "Expiry Date is required"),
  revocationReason: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateCertificateSchema = z.object({
  status: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  revocationReason: z.string().optional().nullable(),
});

// Report Run schema
export const createReportRunSchema = z.object({
  id: z.string().optional(),
  templateId: z.string().min(1, "Template ID is required"),
  name: z.string().min(1, "Name is required"),
  format: z.string().min(1, "Format is required"),
  status: z.string().optional(),
  generatedAt: z.string().optional(),
  url: z.string().optional().nullable(),
  filtersJson: z.string().optional().nullable(),
});

// Notification schemas
export const createNotificationSchema = z.object({
  id: z.string().optional(),
  userId: z.string().min(1, "User ID is required"),
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  category: z.string().min(1, "Category is required"),
  priority: z.string().optional(),
  status: z.string().optional(),
  actionUrl: z.string().optional().nullable(),
  createdAt: z.string().optional(),
});

export const updateNotificationSchema = z.object({
  status: z.string().optional(),
});

// Settings schema
export const updateSettingsSchema = z.object({
  organizationName: z.string().optional(),
  contactEmail: z.string().email("Invalid email format").optional(),
  sessionTimeoutMinutes: z.number().int().positive().optional(),
  requireMfa: z.boolean().optional(),
  passwordComplexity: z.string().optional(),
  allowedIpRanges: z.string().optional().nullable(),
});

// Slide Runtime Stage 03 schemas
export const initiateSlideRuntimeSchema = z.object({
  slideBlueprintId: z.string().trim().min(1, "Slide blueprint ID is required").max(120),
});

export const approveSlideRuntimeSchema = z.object({
  edits: z.array(
    z.object({
      slideId: z.string().trim().min(1, "Slide ID is required").max(100),
      title: z.string().trim().optional(),
      content: z.any().optional(),
    })
  ).optional().default([]),
});
