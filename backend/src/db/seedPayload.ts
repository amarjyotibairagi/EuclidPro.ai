// Backend-owned seed arrays matching database schema definitions

export const tenantsSeed = [
  {
    id: "ten-1",
    name: "Euclid Core Operations",
    industry: "Operations & Workforce Enablement",
    slug: "euclid-operations",
    status: "Active",
    complianceBaselineStatus: "Provisioned",
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "ten-2",
    name: "AeroSpace Training Corp",
    industry: "Aviation & Engineering",
    slug: "aero-training",
    status: "Onboarding",
    complianceBaselineStatus: "None",
    createdAt: "2026-05-15T00:00:00Z",
  },
  {
    id: "ten-demo-ent",
    name: "Demo Enterprise",
    industry: "Logistics & Safety Operations",
    slug: "demo-enterprise",
    status: "Active",
    complianceBaselineStatus: "Provisioned",
    createdAt: "2026-06-10T07:39:06.747Z",
  }
];

export const platformUsersSeed = [
  {
    id: "plt-1",
    name: "PLATFORM ADMIN 001",
    email: "platform.admin.001@euclidpro.local",
    role: "PLATFORM_ADMIN",
    status: "Active",
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "plt-2",
    name: "SUPPORT AGENT 001",
    email: "support.agent.001@euclidpro.local",
    role: "SUPPORT_AGENT",
    status: "Active",
    createdAt: "2026-02-10T00:00:00Z"
  }
];

export const usersSeed = [
  {
    id: "usr-1",
    tenantId: "ten-1",
    name: "TRAINEE 002",
    email: "trainee.002@euclid-operations.local",
    employeeId: "EMP-001",
    status: "Active",
    role: "Learner",
    siteId: "site-1",
    jobRoleId: "role-1",
    teamId: "team-1",
    workAreaId: "work-1",
    createdAt: "2026-01-02T00:00:00Z"
  },
  {
    id: "usr-2",
    tenantId: "ten-1",
    name: "TENANT MANAGER 002",
    email: "tenant.manager.002@euclid-operations.local",
    employeeId: "EMP-002",
    status: "Active",
    role: "Assessor/Manager",
    siteId: "site-1",
    jobRoleId: "role-2",
    teamId: "team-1",
    workAreaId: "work-1",
    createdAt: "2026-01-03T00:00:00Z"
  },
  {
    id: "usr-demo-1",
    tenantId: "ten-demo-ent",
    name: "TENANT ADMIN 001",
    email: "admin@demo-enterprise.com",
    employeeId: "EMP-DEMO-001",
    status: "Active",
    role: "TENANT_ADMIN",
    siteId: "site-demo-1",
    jobRoleId: "role-demo-1",
    teamId: "team-demo-1",
    workAreaId: "work-demo-1",
    createdAt: "2026-06-10T07:39:06.747Z"
  },
  {
    id: "usr-demo-11",
    tenantId: "ten-demo-ent",
    name: "TENANT MANAGER 001",
    email: "manager@demo-enterprise.com",
    employeeId: "EMP-DEMO-011",
    status: "Active",
    role: "ASSESSOR_MANAGER",
    siteId: "site-demo-1",
    jobRoleId: "role-demo-3",
    teamId: "team-demo-3",
    workAreaId: "work-demo-1",
    createdAt: "2026-06-10T07:39:06.747Z"
  },
  {
    id: "usr-demo-26",
    tenantId: "ten-demo-ent",
    name: "TRAINEE 001",
    email: "trainee@demo-enterprise.com",
    employeeId: "EMP-DEMO-026",
    status: "Active",
    role: "LEARNER",
    siteId: "site-demo-2",
    jobRoleId: "role-demo-2",
    teamId: "team-demo-2",
    workAreaId: "work-demo-2",
    createdAt: "2026-06-10T07:39:06.747Z"
  }
];

export const teamsSeed = [
  {
    id: "team-1",
    tenantId: "ten-1",
    name: "Frontline Operations",
    description: "Frontline workforce handling operational processes and site procedures.",
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const jobRolesSeed = [
  {
    id: "role-1",
    tenantId: "ten-1",
    name: "Equipment Operations Specialist",
    description: "Operates and maintains complex operational equipment.",
    code: "EOS-01",
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "role-2",
    tenantId: "ten-1",
    name: "Operations Supervisor",
    description: "Manages frontline workflows and oversees site safety standards",
    code: "OPS-SUP",
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const sitesSeed = [
  {
    id: "site-1",
    tenantId: "ten-1",
    name: "Central Campus Alpha",
    location: "Sector 4 Operations Hub",
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const workAreasSeed = [
  {
    id: "work-1",
    tenantId: "ten-1",
    name: "High-Risk Work Area",
    description: "Dedicated area for controlled work activities and practical verification.",
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const competenciesSeed = [
  {
    id: "comp-1",
    tenantId: "ten-1",
    name: "Hazard Control Protocols",
    description: "Demonstrated ability to identify and neutralize physical hazards in high-stakes environments.",
    category: "Safety Standards",
    level: "Core",
    status: "Active",
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "comp-2",
    tenantId: "ten-1",
    name: "Advanced Equipment Operations",
    description: "Precision handling, load planning, and controlled work-area procedures.",
    category: "Equipment Operation",
    level: "Technical",
    status: "Active",
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const certificationRulesSeed = [
  {
    id: "rule-1",
    tenantId: "ten-1",
    name: "Annual Safety Certification",
    description: "Standard safety rule requiring re-examination every 365 days.",
    validityDays: 365,
    requiredScore: 85,
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const competencyMappingsSeed = [
  {
    id: "map-1",
    tenantId: "ten-1",
    jobRoleId: "role-1",
    competencyId: "comp-1",
    isRequired: true,
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const complianceRecordsSeed = [
  {
    id: "rec-1",
    tenantId: "ten-1",
    userId: "usr-1",
    competencyId: "comp-1",
    status: "Compliant",
    lastAssessed: "2026-02-01T00:00:00Z",
    nextDue: "2027-02-01T00:00:00Z",
    score: 90,
    createdAt: "2026-02-01T00:00:00Z"
  }
];

export const trainingModulesSeed = [
  {
    id: "mod-1",
    tenantId: "ten-1",
    title: "Introduction to Workplace Hazard Controls",
    description: "Core module detailing workflow boundaries and controlled-area safety.",
    status: "PUBLISHED",
    category: "Safety Standards",
    durationMinutes: 20,
    createdAt: "2026-01-10T00:00:00Z"
  }
];

export const moduleSlidesSeed = [
  {
    id: "slide-1",
    tenantId: "ten-1",
    moduleId: "mod-1",
    title: "Identifying Common Risks",
    content: "Operational work areas contain hazards such as restricted visibility, moving equipment, and changing task boundaries.",
    orderIndex: 0
  }
];

export const moduleQuestionsSeed = [
  {
    id: "quest-1",
    tenantId: "ten-1",
    moduleId: "mod-1",
    questionText: "What is the primary action when restricted visibility is encountered?",
    optionsJson: JSON.stringify(["Proceed slowly", "Sound horn and wait", "Bypass standard path"]),
    correctOptionIndex: 1
  }
];

export const assessmentTemplatesSeed = [
  {
    id: "template-1",
    tenantId: "ten-1",
    name: "Standard Workplace Safety Assessment",
    description: "Mandatory test template matching safety guidelines.",
    moduleId: "mod-1",
    passPercentage: 80,
    createdAt: "2026-01-11T00:00:00Z"
  }
];

export const scheduledAssessmentsSeed = [
  {
    id: "sched-1",
    tenantId: "ten-1",
    templateId: "template-1",
    userId: "usr-1",
    reviewerId: "usr-2",
    scheduledDate: "2026-06-15T14:00:00Z",
    status: "Scheduled",
    createdAt: "2026-06-01T00:00:00Z"
  }
];

export const reviewersSeed = [
  {
    id: "usr-2",
    tenantId: "ten-1",
    name: "TENANT MANAGER 002",
    role: "Assessor/Manager",
    activeAssignmentsCount: 1
  }
];

export const issuedCertificatesSeed = [
  {
    id: "cert-1",
    tenantId: "ten-1",
    userId: "usr-1",
    competencyId: "comp-1",
    ruleId: "rule-1",
    status: "Active",
    issueDate: "2026-02-01T00:00:00Z",
    expiryDate: "2027-02-01T00:00:00Z",
    revocationReason: null,
    createdAt: "2026-02-01T00:00:00Z"
  }
];

export const reportRunsSeed = [
  {
    id: "rep-1",
    tenantId: "ten-1",
    templateId: "temp-rep-1",
    name: "Monthly Compliance Summary Q1",
    format: "PDF",
    status: "Completed",
    generatedAt: "2026-03-31T23:59:59Z",
    url: "https://r2.euclidpro.com/ten-1/reports/rep-1.pdf",
    filtersJson: JSON.stringify({ siteId: "site-1" })
  }
];

export const notificationRecordsSeed = [
  {
    id: "ntf-1",
    tenantId: "ten-1",
    userId: "usr-1",
    title: "Assigned Training Approaching Due Date",
    message: "Your course 'Introduction to Workplace Hazard Controls' is due in 3 days.",
    category: "Compliance",
    priority: "High",
    status: "Unread",
    actionUrl: "#workspace=learner_app&page=ln_dashboard",
    createdAt: "2026-06-03T10:00:00Z"
  }
];

export const notificationRulesSeed = [
  {
    id: "rule-notify-1",
    tenantId: "ten-1",
    triggerType: "OnCertificationLapsed",
    channel: "In-App",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const auditEventsSeed = [
  {
    id: "aud-1",
    tenantId: "ten-1",
    userId: "usr-2",
    actorName: "TENANT MANAGER 002",
    action: "Assigned Assessment",
    details: "Scheduled workplace safety review for learner TRAINEE 002 (EMP-001)",
    category: "Compliance",
    severity: "Info",
    timestamp: "2026-06-01T08:30:00Z"
  }
];

export const tenantSettingsSeed = [
  {
    id: "set-ten-1",
    tenantId: "ten-1",
    organizationName: "Euclid Core Operations",
    contactEmail: "tenant-admin@euclid-operations.com",
    sessionTimeoutMinutes: 30,
    requireMfa: true,
    passwordComplexity: "Strong",
    allowedIpRanges: "",
    updatedAt: "2026-01-01T00:00:00Z"
  }
];

export const integrationConfigsSeed = [
  {
    id: "int-1",
    tenantId: "ten-1",
    systemName: "Identity Provider",
    type: "Identity",
    status: "Disconnected",
    syncInterval: "Manual",
    lastSync: null,
    configJson: JSON.stringify({ mode: "mock" }),
    createdAt: "2026-01-01T00:00:00Z"
  }
];

export const outboxEventsSeed = [
  {
    id: "out-1",
    tenantId: "ten-1",
    eventType: "tenant.seeded",
    payloadJson: JSON.stringify({ tenantId: "ten-1" }),
    status: "Pending",
    occurredAt: "2026-01-01T00:00:00Z",
    processedAt: null
  }
];

export const devLoginAccountsSeed = [
  {
    id: "dev-plt-admin",
    loginId: "platform.admin",
    password: "platform123",
    displayName: "PLATFORM ADMIN 001",
    role: "PLATFORM_ADMIN",
    tenantId: null,
    userId: "plt-1",
    workspacesJson: JSON.stringify(["platform_console"]),
    defaultWorkspace: "platform_console",
    defaultPage: "pc_tenants",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-ten-admin",
    loginId: "tenant.admin",
    password: "admin123",
    role: "TENANT_ADMIN",
    displayName: "TENANT ADMIN 002",
    tenantId: "ten-1",
    userId: "usr-admin",
    workspacesJson: JSON.stringify(["admin_workspace", "manager_view", "learner_app"]),
    defaultWorkspace: "admin_workspace",
    defaultPage: "ad_dashboard",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-author",
    loginId: "content.author",
    password: "author123",
    role: "AUTHOR",
    displayName: "CONTENT AUTHOR 001",
    tenantId: "ten-1",
    userId: "usr-author",
    workspacesJson: JSON.stringify(["learner_app"]),
    defaultWorkspace: "learner_app",
    defaultPage: "courses",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-manager",
    loginId: "review.manager",
    password: "manager123",
    role: "ASSESSOR_MANAGER",
    displayName: "TENANT MANAGER 002",
    tenantId: "ten-1",
    userId: "usr-2",
    workspacesJson: JSON.stringify(["manager_view", "learner_app"]),
    defaultWorkspace: "manager_view",
    defaultPage: "mg_dashboard",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-learner",
    loginId: "learner.user",
    password: "learner123",
    role: "LEARNER",
    displayName: "TRAINEE 002",
    tenantId: "ten-1",
    userId: "usr-1",
    workspacesJson: JSON.stringify(["learner_app"]),
    defaultWorkspace: "learner_app",
    defaultPage: "ln_dashboard",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-support",
    loginId: "support.agent",
    password: "support123",
    role: "SUPPORT_AGENT",
    displayName: "SUPPORT AGENT 001",
    tenantId: null,
    userId: "plt-2",
    workspacesJson: JSON.stringify(["platform_console"]),
    defaultWorkspace: "platform_console",
    defaultPage: "pc_support",
    enabled: true,
    createdAt: "2026-01-01T00:00:00Z"
  },
  {
    id: "dev-demo-admin",
    loginId: "demo.admin",
    password: "admin123",
    displayName: "TENANT ADMIN 001",
    role: "TENANT_ADMIN",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-1",
    workspacesJson: JSON.stringify(["admin_workspace", "manager_view", "learner_app"]),
    defaultWorkspace: "admin_workspace",
    defaultPage: "ad_dashboard",
    enabled: true,
    createdAt: "2026-06-10T07:39:06.747Z"
  },
  {
    id: "dev-demo-manager",
    loginId: "demo.manager",
    password: "manager123",
    displayName: "TENANT MANAGER 001",
    role: "ASSESSOR_MANAGER",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-11",
    workspacesJson: JSON.stringify(["manager_view", "learner_app"]),
    defaultWorkspace: "manager_view",
    defaultPage: "mg_dashboard",
    enabled: true,
    createdAt: "2026-06-10T07:39:06.747Z"
  },
  {
    id: "dev-demo-trainee",
    loginId: "demo.trainee",
    password: "learner123",
    displayName: "TRAINEE 001",
    role: "LEARNER",
    tenantId: "ten-demo-ent",
    userId: "usr-demo-26",
    workspacesJson: JSON.stringify(["learner_app"]),
    defaultWorkspace: "learner_app",
    defaultPage: "ln_dashboard",
    enabled: true,
    createdAt: "2026-06-10T07:39:06.747Z"
  }
];
