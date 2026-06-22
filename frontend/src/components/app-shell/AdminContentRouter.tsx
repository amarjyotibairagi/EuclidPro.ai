"use client";

import React from "react";
import { NavItem, Workspace } from "../../types/navigation";
import { UserRecord, Team, JobRole, Site, WorkArea } from "../../data/admin";
import { Competency, CertificationRule, CompetencyMapping, UserComplianceRecord } from "../../data/compliance";
import { TrainingModule } from "../../data/modules";
import { AssignedTraining } from "../../data/learner";
import { ScheduledAssessment } from "../../data/assessments";

// Reports & Certificates imports
import { ReportTemplate, GeneratedReport } from "../../data/reports";
import { IssuedCertificate, CertificateTemplate } from "../../data/certificates";
import ReportsRouter from "../reports/ReportsRouter";
import CertificatesRouter from "../certificates/CertificatesRouter";

// Notifications & Audit imports
import { NotificationRecord, NotificationRule } from "../../data/notifications";
import { AuditEvent } from "../../data/audit";
import NotificationsRouter from "../notifications/NotificationsRouter";
import AuditRouter from "../audit/AuditRouter";

// Settings imports
import { TenantSettings, SecuritySettings, IntegrationConfig } from "../../data/settings";
import SettingsRouter from "../settings/SettingsRouter";

import DashboardView from "./DashboardView";
import PlaceholderView from "./PlaceholderView";
import UsersScreen from "../admin/UsersScreen";
import MasterDataScreen from "../admin/MasterDataScreen";

// Compliance Screens
import CompetenciesScreen from "../compliance/CompetenciesScreen";
import CertificationRulesScreen from "../compliance/CertificationRulesScreen";
import MappingsScreen from "../compliance/MappingsScreen";
import MatrixScreen from "../compliance/MatrixScreen";

// Access Control & Config History Screens
import RolesPermissionsScreen from "../access-control/RolesPermissionsScreen";
import LanguagesScreen from "../access-control/LanguagesScreen";
import ConfigVersionHistoryScreen from "../access-control/ConfigVersionHistoryScreen";

interface AdminContentRouterProps {
  activeItem: NavItem;
  activeWorkspace: Workspace;
  
  // Data States
  users: UserRecord[];
  teams: Team[];
  jobRoles: JobRole[];
  sites: Site[];
  workAreas: WorkArea[];
  
  competencies: Competency[];
  certRules: CertificationRule[];
  mappings: CompetencyMapping[];
  complianceRecords: UserComplianceRecord[];
  modules: TrainingModule[];
  assignedTraining: AssignedTraining[];
  scheduledAssessments: ScheduledAssessment[];
  
  // Action Triggers
  onAddUser: (user: UserRecord) => void;
  onEditUser: (user: UserRecord) => void;
  onDeactivateUser: (id: string) => void;
  onActivateUser: (id: string) => void;
  onImportUsers: (newUsers: UserRecord[]) => void;

  onAddTeam: (team: Team) => void;
  onEditTeam: (team: Team) => void;
  onDeleteTeam: (id: string) => void;
  onAddJobRole: (jobRole: JobRole) => void;
  onEditJobRole: (jobRole: JobRole) => void;
  onDeleteJobRole: (id: string) => void;
  onAddSite: (site: Site) => void;
  onEditSite: (site: Site) => void;
  onDeleteSite: (id: string) => void;
  onAddWorkArea: (workArea: WorkArea) => void;
  onEditWorkArea: (workArea: WorkArea) => void;
  onDeleteWorkArea: (id: string) => void;

  onAddCompetency: (comp: Competency) => void;
  onEditCompetency: (comp: Competency) => void;
  onDeleteCompetency: (id: string) => void;

  onAddRule: (rule: CertificationRule) => void;
  onEditRule: (rule: CertificationRule) => void;
  onDeleteRule: (id: string) => void;

  onAddMapping: (mapping: CompetencyMapping) => void;
  onEditMapping: (mapping: CompetencyMapping) => void;
  onDeleteMapping: (id: string) => void;

  onUpdateComplianceRecord: (record: UserComplianceRecord) => void;
  // Reports Props
  reports: GeneratedReport[];
  reportTemplates: ReportTemplate[];
  onGenerateReport: (newReport: GeneratedReport) => void;
  onDeleteReport: (id: string) => void;

  // Certificates Props
  issuedCertificates: IssuedCertificate[];
  certificateTemplates: CertificateTemplate[];
  onUpdateCertificateStatus: (
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => void;

  // Notifications Props
  notifications: NotificationRecord[];
  notificationRules: NotificationRule[];
  onUpdateNotificationStatus: (id: string, status: NotificationRecord["status"]) => void;
  onToggleNotificationRule: (id: string) => void;
  onMarkAllNotificationsRead: () => void;

  // Audit Props
  auditEvents: AuditEvent[];

  // Settings Props
  tenantSettings: TenantSettings;
  onSaveTenantSettings: (s: TenantSettings) => void;
  securitySettings: SecuritySettings;
  onSaveSecuritySettings: (s: SecuritySettings) => void;
  integrations: IntegrationConfig[];
  onUpdateIntegration: (i: IntegrationConfig) => void;

  showToast: (type: "success" | "warning" | "error" | "info", message: string) => void;
  onPageChange: (item: NavItem) => void;
}

export default function AdminContentRouter({
  activeItem,
  activeWorkspace,
  users,
  teams,
  jobRoles,
  sites,
  workAreas,
  competencies,
  certRules,
  mappings,
  complianceRecords,
  modules,
  assignedTraining,
  scheduledAssessments,
  onAddUser,
  onEditUser,
  onDeactivateUser,
  onActivateUser,
  onImportUsers,
  onAddTeam,
  onEditTeam,
  onDeleteTeam,
  onAddJobRole,
  onEditJobRole,
  onDeleteJobRole,
  onAddSite,
  onEditSite,
  onDeleteSite,
  onAddWorkArea,
  onEditWorkArea,
  onDeleteWorkArea,
  onAddCompetency,
  onEditCompetency,
  onDeleteCompetency,
  onAddRule,
  onEditRule,
  onDeleteRule,
  onAddMapping,
  onEditMapping,
  onDeleteMapping,
  onUpdateComplianceRecord,
  reports,
  reportTemplates,
  onGenerateReport,
  onDeleteReport,
  issuedCertificates,
  certificateTemplates,
  onUpdateCertificateStatus,
  notifications,
  notificationRules,
  onUpdateNotificationStatus,
  onToggleNotificationRule,
  onMarkAllNotificationsRead,
  auditEvents,
  tenantSettings,
  onSaveTenantSettings,
  securitySettings,
  onSaveSecuritySettings,
  integrations,
  onUpdateIntegration,
  showToast,
  onPageChange
}: AdminContentRouterProps) {
  if (activeWorkspace.id !== "admin_workspace") {
    return (
      <PlaceholderView
        activeItem={activeItem}
        activeWorkspace={activeWorkspace}
        showToast={showToast}
      />
    );
  }

  switch (activeItem.id) {
    case "ad_dashboard":
      return (
        <DashboardView
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          competencies={competencies}
          mappings={mappings}
          complianceRecords={complianceRecords}
          modules={modules}
          assignedTraining={assignedTraining}
          scheduledAssessments={scheduledAssessments}
          showToast={showToast}
        />
      );
    
    case "ad_users":
      return (
        <UsersScreen
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          onAddUser={onAddUser}
          onEditUser={onEditUser}
          onDeactivateUser={onDeactivateUser}
          onActivateUser={onActivateUser}
          onImportUsers={onImportUsers}
          showToast={showToast}
          scopeLabel="Tenant-wide user directory"
          assignedTraining={assignedTraining}
          complianceRecords={complianceRecords}
          issuedCertificates={issuedCertificates}
          scheduledAssessments={scheduledAssessments}
          competencies={competencies}
        />
      );

    case "ad_master_data":
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { id: "ad_md_job_roles", label: "Job Roles & Grades", desc: "Configure job roles, compliance requirements, and grades." },
            { id: "ad_md_sites", label: "Sites", desc: "Provision primary work sites used for assignment and reporting." },
            { id: "ad_md_work_areas", label: "Work Areas", desc: "Manage work areas used for local assignment and access." }
          ].map((card) => (
            <div
              key={card.id}
              className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-md flex flex-col justify-between h-40 transition-default"
            >
              <div>
                <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5">{card.label}</h3>
                <p className="text-xs text-text-muted">{card.desc}</p>
              </div>
              <button
                onClick={() => {
                  const foundChild = activeWorkspace.items
                    .find((it) => it.id === "ad_master_data")
                    ?.children?.find((c) => c.id === card.id);
                  if (foundChild) {
                    onPageChange(foundChild);
                  } else {
                    const topLevel = activeWorkspace.items.find((it) => it.id === card.id);
                    if (topLevel) onPageChange(topLevel);
                  }
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold self-start mt-4"
              >
                Manage Category
              </button>
            </div>
          ))}
        </div>
      );

    case "ad_md_teams":
      return (
        <MasterDataScreen
          category="teams"
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          onAddTeam={onAddTeam}
          onEditTeam={onEditTeam}
          onDeleteTeam={onDeleteTeam}
          onAddJobRole={onAddJobRole}
          onEditJobRole={onEditJobRole}
          onDeleteJobRole={onDeleteJobRole}
          onAddSite={onAddSite}
          onEditSite={onEditSite}
          onDeleteSite={onDeleteSite}
          onAddWorkArea={onAddWorkArea}
          onEditWorkArea={onEditWorkArea}
          onDeleteWorkArea={onDeleteWorkArea}
          showToast={showToast}
          assignedTraining={assignedTraining}
          mappings={mappings}
        />
      );

    case "ad_md_job_roles":
      return (
        <MasterDataScreen
          category="jobRoles"
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          onAddTeam={onAddTeam}
          onEditTeam={onEditTeam}
          onDeleteTeam={onDeleteTeam}
          onAddJobRole={onAddJobRole}
          onEditJobRole={onEditJobRole}
          onDeleteJobRole={onDeleteJobRole}
          onAddSite={onAddSite}
          onEditSite={onEditSite}
          onDeleteSite={onDeleteSite}
          onAddWorkArea={onAddWorkArea}
          onEditWorkArea={onEditWorkArea}
          onDeleteWorkArea={onDeleteWorkArea}
          showToast={showToast}
          assignedTraining={assignedTraining}
          mappings={mappings}
        />
      );

    case "ad_md_sites":
      return (
        <MasterDataScreen
          category="sites"
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          onAddTeam={onAddTeam}
          onEditTeam={onEditTeam}
          onDeleteTeam={onDeleteTeam}
          onAddJobRole={onAddJobRole}
          onEditJobRole={onEditJobRole}
          onDeleteJobRole={onDeleteJobRole}
          onAddSite={onAddSite}
          onEditSite={onEditSite}
          onDeleteSite={onDeleteSite}
          onAddWorkArea={onAddWorkArea}
          onEditWorkArea={onEditWorkArea}
          onDeleteWorkArea={onDeleteWorkArea}
          showToast={showToast}
          assignedTraining={assignedTraining}
          mappings={mappings}
        />
      );

    case "ad_md_work_areas":
      return (
        <MasterDataScreen
          category="workAreas"
          users={users}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          workAreas={workAreas}
          onAddTeam={onAddTeam}
          onEditTeam={onEditTeam}
          onDeleteTeam={onDeleteTeam}
          onAddJobRole={onAddJobRole}
          onEditJobRole={onEditJobRole}
          onDeleteJobRole={onDeleteJobRole}
          onAddSite={onAddSite}
          onEditSite={onEditSite}
          onDeleteSite={onDeleteSite}
          onAddWorkArea={onAddWorkArea}
          onEditWorkArea={onEditWorkArea}
          onDeleteWorkArea={onDeleteWorkArea}
          showToast={showToast}
          assignedTraining={assignedTraining}
          mappings={mappings}
        />
      );

    case "ad_compliance":
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { id: "ad_competencies", label: "Competencies Registry", desc: "Manage training requirements, definitions, and scope." },
            { id: "ad_cert_rules", label: "Certification Rules", desc: "Design rules for renewal, validity windows, and thresholds." },
            { id: "ad_mappings", label: "Operational Mappings", desc: "Bind roles, sites, and teams to required competencies." },
            { id: "ad_matrix", label: "Competency Training Matrix", desc: "Interactive grid of workforce compliance metrics." },
            { id: "ad_config_history", label: "Configuration History", desc: "Chronological logs of compliance version updates." }
          ].map((card) => (
            <div
              key={card.id}
              className="card-hover bg-bg-white border border-color-border-subtle p-5 rounded-radius-md shadow-sm flex flex-col justify-between h-40 transition-default"
            >
              <div>
                <h3 className="font-display font-semibold text-sm text-brand-navy mb-1.5">{card.label}</h3>
                <p className="text-xs text-text-muted">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const foundChild = activeWorkspace.items
                    .find((it) => it.id === "ad_compliance")
                    ?.children?.find((c) => c.id === card.id);
                  if (foundChild) {
                    onPageChange(foundChild);
                  } else {
                    const sibling = activeWorkspace.items.find((it) => it.id === card.id);
                    if (sibling) onPageChange(sibling);
                  }
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-radius-md bg-brand-gold text-brand-navy shadow-sm hover:shadow-gold-glow transition-default font-bold self-start mt-4"
              >
                Open Section
              </button>
            </div>
          ))}
        </div>
      );

    case "ad_competencies":
      return (
        <CompetenciesScreen
          competencies={competencies}
          certRules={certRules}
          mappings={mappings}
          onAddCompetency={onAddCompetency}
          onEditCompetency={onEditCompetency}
          onDeleteCompetency={onDeleteCompetency}
          showToast={showToast}
        />
      );

    case "ad_cert_rules":
      return (
        <CertificationRulesScreen
          certRules={certRules}
          competencies={competencies}
          mappings={mappings}
          onAddRule={onAddRule}
          onEditRule={onEditRule}
          onDeleteRule={onDeleteRule}
          showToast={showToast}
        />
      );

    case "ad_mappings":
      return (
        <MappingsScreen
          mappings={mappings}
          competencies={competencies}
          certRules={certRules}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          onAddMapping={onAddMapping}
          onEditMapping={onEditMapping}
          onDeleteMapping={onDeleteMapping}
          showToast={showToast}
        />
      );

    case "ad_matrix":
      return (
        <MatrixScreen
          users={users}
          competencies={competencies}
          complianceRecords={complianceRecords}
          teams={teams}
          jobRoles={jobRoles}
          sites={sites}
          onUpdateComplianceRecord={onUpdateComplianceRecord}
          showToast={showToast}
        />
      );

    case "ad_reports":
      return (
        <ReportsRouter
          reports={reports}
          templates={reportTemplates}
          sites={sites}
          onGenerateReport={onGenerateReport}
          onDeleteReport={onDeleteReport}
          showToast={showToast}
        />
      );

    case "ad_certificates":
      return (
        <CertificatesRouter
          issuedCertificates={issuedCertificates}
          templates={certificateTemplates}
          users={users}
          sites={sites}
          competencies={competencies}
          onUpdateStatus={onUpdateCertificateStatus}
          showToast={showToast}
        />
      );

    case "ad_notifications":
      return (
        <NotificationsRouter
          notifications={notifications}
          rules={notificationRules}
          onUpdateStatus={onUpdateNotificationStatus}
          onToggleRule={onToggleNotificationRule}
          onMarkAllRead={onMarkAllNotificationsRead}
          showToast={showToast}
        />
      );

    case "ad_audit":
      return (
        <AuditRouter
          events={auditEvents}
          showToast={showToast}
        />
      );

    case "ad_set_roles":
      return <RolesPermissionsScreen showToast={showToast} />;

    case "ad_set_languages":
      return <LanguagesScreen showToast={showToast} />;

    case "ad_config_history":
      return <ConfigVersionHistoryScreen showToast={showToast} />;

    case "ad_settings":
    case "ad_set_branding":
    case "ad_set_integrations":
      return (
        <SettingsRouter
          key={activeItem.id}
          activeItem={activeItem}
          tenantSettings={tenantSettings}
          onSaveTenantSettings={onSaveTenantSettings}
          securitySettings={securitySettings}
          onSaveSecuritySettings={onSaveSecuritySettings}
          notificationRules={notificationRules}
          onToggleNotificationRule={onToggleNotificationRule}
          integrations={integrations}
          onUpdateIntegration={onUpdateIntegration}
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
