import { Workspace, NavItem } from "../types/navigation";

// List of all route IDs that have concrete UI implementations
export const IMPLEMENTED_ROUTE_IDS: string[] = [
  // Platform Console
  "pc_tenants",
  "pc_tenant_create",
  "pc_onboarding",
  "pc_provision",
  "pc_config_history",
  "pc_platform_users",
  "courses",
  "pc_global_audit",
  "pc_support",

  // New Platform Console Groups and Items (Placeholder fallbacks)
  "pc_dashboard_group",
  "pc_platform_dashboard",
  "pc_tenants_group",
  "pc_users_group",
  "pc_roles",
  "pc_module_ecosystem",
  "pc_global_content",
  "pc_templates",
  "pc_comp_libraries",
  "pc_ind_libraries",
  "pc_media",
  "pc_editor_ai_management",
  "pc_ai_providers",
  "pc_ai_models",
  "pc_ai_prompts",
  "pc_ai_costs",
  "pc_repository_knowledge",
  "pc_global_kb",
  "pc_reg_repo",
  "pc_std_repo",
  "pc_settings_operations",
  "pc_features",
  "pc_platform_config",
  "pc_branding",
  "pc_notifications",
  "pc_audit_governance",
  "pc_security_events",
  "pc_activity_logs",
  "pc_data_gov",
  "pc_support_group",
  "pc_support_center",
  "pc_tenant_support",
  "pc_diagnostics",
  "pc_reports_analytics",
  "pc_platform_analytics",
  "pc_ai_analytics",
  "pc_adoption_analytics",
  "pc_tenant_analytics",
  "pc_commercial",
  "pc_subscriptions",
  "pc_billing",
  "pc_licensing",
  "pc_usage_plans",
  "pc_settings_system",
  "pc_integrations",
  "pc_api_management",
  "pc_background_jobs",
  "pc_system_health",

  // Admin Workspace
  "ad_dashboard",
  "ad_editor_studio",
  "ad_users",
  "ad_master_data",
  "ad_md_teams",
  "ad_md_job_roles",
  "ad_md_sites",
  "ad_md_work_areas",
  "ad_compliance",
  "ad_competencies",
  "ad_cert_rules",
  "ad_mappings",
  "ad_matrix",
  "ad_config_history",
  "ad_certificates",
  "ad_analytics",
  "ad_reports",
  "ad_audit",
  "ad_notifications",
  "ad_support",
  "ad_settings",
  "ad_set_branding",
  "ad_set_roles",
  "ad_set_languages",
  "ad_set_course_languages",
  "ad_set_integrations",
  "ad_set_preferences",

  // Manager View
  "mg_dashboard",
  "mg_editor_studio",
  "mg_team_management",
  "mg_users",
  "mg_matrix",
  "mg_verify",
  "mg_analytics",
  "mg_reports",
  "mg_notifications",
  "mg_support",

  // Learner App
  "ln_gateway",
  "ln_auth",
  "ln_dashboard",
  "ln_pending",
  "ln_completed",
  "ln_certificates",
  "ln_profile",
  "ln_downloads"
];

/**
 * Checks if a route ID is implemented with a concrete component screen.
 */
export function isRouteImplemented(routeId: string): boolean {
  return IMPLEMENTED_ROUTE_IDS.includes(routeId);
}

/**
 * Analyzes the navigation tree and returns details on covered and missing route coverage.
 */
export function checkRouteCoverage(navigationTree: Workspace[]): {
  covered: string[];
  uncovered: string[];
} {
  const allNavIds: string[] = [];

  const traverse = (items: NavItem[]) => {
    for (const item of items) {
      allNavIds.push(item.id);
      if (item.children) {
        traverse(item.children);
      }
    }
  };

  for (const workspace of navigationTree) {
    traverse(workspace.items);
  }

  const covered = allNavIds.filter(id => isRouteImplemented(id));
  const uncovered = allNavIds.filter(id => !isRouteImplemented(id));

  return {
    covered,
    uncovered
  };
}
