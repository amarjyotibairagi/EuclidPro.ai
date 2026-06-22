import { Workspace } from "../types/navigation";

export const navigationTree: Workspace[] = [
  {
    id: "platform_console",
    label: "Platform Console",
    platform: "web",
    roles: ["PLATFORM_ADMIN", "SUPPORT_AGENT"],
    scope: "cross_tenant",
    items: [
      {
        id: "pc_dashboard_group",
        label: "Dashboard",
        children: [
          { id: "pc_platform_dashboard", label: "Platform Dashboard" }
        ]
      },
      {
        id: "pc_tenants_group",
        label: "Tenant Management",
        children: [
          { id: "pc_tenants", label: "Tenants", module: "M1", screens: ["PC-01", "PC-02"] },
          { id: "pc_provision", label: "Tenant Onboarding", module: "M4" },
          { id: "pc_tenant_create", label: "Tenant Lifecycle", module: "M1" }
        ]
      },
      {
        id: "pc_users_group",
        label: "Platform Users",
        children: [
          { id: "pc_platform_users", label: "Platform Users", module: "M2", screens: ["PC-05"] },
          { id: "pc_roles", label: "Roles & Permissions" }
        ]
      },
      {
        id: "pc_module_ecosystem",
        label: "Content Ecosystem",
        children: [
          { id: "pc_global_content", label: "Global Content Library" },
          { id: "pc_templates", label: "Templates" },
          { id: "pc_comp_libraries", label: "Compliance Libraries" },
          { id: "pc_ind_libraries", label: "Industry Libraries" },
          { id: "pc_media", label: "Media Library" }
        ]
      },
      {
        id: "pc_editor_ai_management",
        label: "AI Management",
        children: [
          { id: "pc_ai_providers", label: "AI Providers" },
          { id: "pc_ai_models", label: "AI Models" },
          { id: "pc_ai_prompts", label: "Prompt Management" },
          { id: "pc_ai_costs", label: "Cost & Usage Monitoring" }
        ]
      },
      {
        id: "pc_repository_knowledge",
        label: "Platform Knowledge",
        children: [
          { id: "pc_global_kb", label: "Global Knowledge Base" },
          { id: "pc_reg_repo", label: "Regulatory Repository" },
          { id: "pc_std_repo", label: "Standards Repository" }
        ]
      },
      {
        id: "pc_settings_operations",
        label: "Platform Operations",
        children: [
          { id: "pc_features", label: "Feature Management" },
          { id: "pc_platform_config", label: "Platform Configuration" },
          { id: "pc_branding", label: "Branding & White Label" },
          { id: "pc_notifications", label: "Notification Services" }
        ]
      },
      {
        id: "pc_audit_governance",
        label: "Governance",
        children: [
          { id: "pc_global_audit", label: "Global Audit", module: "M12", screens: ["PC-06"] },
          { id: "pc_security_events", label: "Security Events" },
          { id: "pc_activity_logs", label: "Activity Logs" },
          { id: "pc_data_gov", label: "Data Governance" }
        ]
      },
      {
        id: "pc_support_group",
        label: "Support",
        children: [
          { id: "pc_support_center", label: "Support Center" },
          { id: "pc_tenant_support", label: "Tenant Support" },
          { id: "pc_support", label: "Impersonation", module: "M2", screens: ["PC-07"] },
          { id: "pc_diagnostics", label: "Diagnostics" }
        ]
      },
      {
        id: "pc_reports_analytics",
        label: "Analytics",
        children: [
          { id: "pc_platform_analytics", label: "Platform Analytics" },
          { id: "pc_ai_analytics", label: "AI Analytics" },
          { id: "pc_adoption_analytics", label: "Adoption Analytics" },
          { id: "pc_tenant_analytics", label: "Tenant Analytics" }
        ]
      },
      {
        id: "pc_commercial",
        label: "Commercial",
        children: [
          { id: "pc_subscriptions", label: "Subscriptions" },
          { id: "pc_billing", label: "Billing" },
          { id: "pc_licensing", label: "Licensing" },
          { id: "pc_usage_plans", label: "Usage Plans" }
        ]
      },
      {
        id: "pc_settings_system",
        label: "System",
        children: [
          { id: "pc_integrations", label: "Integrations" },
          { id: "pc_api_management", label: "API Management" },
          { id: "pc_background_jobs", label: "Background Jobs" },
          { id: "pc_system_health", label: "System Health" }
        ]
      }
    ]
  },
  {
    id: "admin_workspace",
    label: "Admin Workspace",
    platform: "web",
    roles: ["TENANT_ADMIN", "ASSESSOR_MANAGER"],
    scope: "tenant",
    items: [
      { id: "ad_dashboard", label: "Dashboard", module: "M10", screens: ["AD-01"], roles: ["TENANT_ADMIN"] },
      { id: "ad_editor_studio", label: "EuclidPro Studio", module: "M1", roles: ["TENANT_ADMIN"] },
      { id: "courses", label: "Courses", module: "M7", screens: ["AD-06", "AD-07", "AD-08", "AD-09"] },
      { id: "ad_users", label: "Users", module: "M2", screens: ["AD-02", "AD-04"], roles: ["TENANT_ADMIN"] },
      { id: "ad_md_teams", label: "Teams / Projects", module: "M3", roles: ["TENANT_ADMIN"] },
      { id: "ad_master_data", label: "Master Data", module: "M3", screens: ["AD-05"], roles: ["TENANT_ADMIN"], children: [
        { id: "ad_md_job_roles", label: "Job Roles", module: "M3" },
        { id: "ad_md_sites", label: "Sites", module: "M3" },
        { id: "ad_md_work_areas", label: "Work Areas", module: "M3" }
      ]},
      { id: "ad_compliance", label: "Compliance", module: "M4", roles: ["TENANT_ADMIN"], children: [
        { id: "ad_competencies", label: "Competencies", module: "M4", screens: ["AD-10"] },
        { id: "ad_cert_rules", label: "Certification Rules", module: "M4", screens: ["AD-11"] },
        { id: "ad_mappings", label: "Mappings", module: "M4", screens: ["AD-12"] },
        { id: "ad_matrix", label: "Competency / Training Matrix", module: "M4", screens: ["AD-13"], roles: ["TENANT_ADMIN", "ASSESSOR_MANAGER"] },
        { id: "ad_config_history", label: "Config Version History", module: "M4" }
      ]},
      { id: "ad_certificates", label: "Certificates", module: "M5", screens: ["AD-14"], roles: ["TENANT_ADMIN"] },
      { id: "ad_analytics", label: "Analytics", module: "M10", roles: ["TENANT_ADMIN", "ASSESSOR_MANAGER"] },
      { id: "ad_reports", label: "Reports", module: "M10", screens: ["AD-15", "AD-16"], roles: ["TENANT_ADMIN", "ASSESSOR_MANAGER"] },
      { id: "ad_audit", label: "Audit", module: "M12", screens: ["AD-17"], roles: ["TENANT_ADMIN"] },
      { id: "ad_notifications", label: "Notifications", module: "M11", screens: ["AD-18"] },
      { id: "ad_support", label: "Support", module: "M2", roles: ["TENANT_ADMIN"] },
      { id: "ad_settings", label: "Settings", module: "M1", screens: ["AD-19"], roles: ["TENANT_ADMIN"], children: [
        { id: "ad_set_branding", label: "Branding", module: "M1" },
        { id: "ad_set_roles", label: "Roles & Permissions", module: "M2" },
        { id: "ad_set_languages", label: "UI Languages", module: "M1" },
        { id: "ad_set_course_languages", label: "Course Languages", module: "M1" },
        { id: "ad_set_integrations", label: "Integrations", module: "M13" },
        { id: "ad_set_preferences", label: "Tenant Preferences", module: "M1" }
      ]}
    ]
  },
  {
    id: "manager_view",
    label: "Manager View",
    platform: "web_tablet",
    roles: ["TENANT_ADMIN", "ASSESSOR_MANAGER"],
    scope: "population",
    items: [
      { id: "mg_dashboard", label: "Team Dashboard", module: "M10", screens: ["MG-01"] },
      { id: "mg_editor_studio", label: "EuclidPro Studio", module: "M1" },
      { id: "mg_team_management", label: "Team Management", module: "M3" },
      { id: "mg_users", label: "Users", module: "M2", screens: ["AD-02"] },
      { id: "courses", label: "Courses", module: "M7", screens: ["AD-06", "AD-08"] },
      { id: "mg_matrix", label: "Competency Matrix", module: "M4", screens: ["MG-02"] },
      { id: "mg_verify", label: "Verify Competency", module: "M4", screens: ["MG-03"] },
      { id: "mg_analytics", label: "Analytics", module: "M10" },
      { id: "mg_reports", label: "Reports", module: "M10", screens: ["AD-15"] },
      { id: "mg_notifications", label: "Notifications", module: "M11" },
      { id: "mg_support", label: "Support", module: "M2" }
    ]
  },
  {
    id: "learner_app",
    label: "Learner App",
    platform: "mobile_first",
    roles: ["LEARNER", "TENANT_ADMIN", "AUTHOR", "ASSESSOR_MANAGER"],
    scope: "self",
    items: [
      { id: "ln_gateway", label: "Language Gateway", module: "M9", screens: ["LN-01"] },
      { id: "ln_auth", label: "Login / Register", module: "M2", screens: ["LN-02"] },
      { id: "ln_dashboard", label: "Dashboard", module: "M9", screens: ["LN-03"], children: [
        { id: "ln_pending", label: "Pending", module: "M9" },
        { id: "ln_completed", label: "Completed", module: "M9" }
      ]},
      { id: "courses", label: "Courses", module: "M7", screens: ["LN-04", "LN-05"] },
      { id: "ln_certificates", label: "My Certificates", module: "M5", screens: ["LN-06"] },
      { id: "ln_profile", label: "Profile", module: "M2", screens: ["LN-07"] },
      { id: "ln_downloads", label: "Downloads", module: "M9", screens: ["LN-08"] }
    ]
  }
];
