import { closeDb, getDb } from "./client.js";
import {
  assessmentTemplates,
  auditEvents,
  certificationRules,
  competencies,
  competencyMappings,
  complianceRecords,
  integrationConfigs,
  issuedCertificates,
  jobRoles,
  moduleQuestions,
  moduleSlides,
  notificationRecords,
  notificationRules,
  outboxEvents,
  platformUsers,
  reportRuns,
  reviewers,
  scheduledAssessments,
  sites,
  teams,
  tenantSettings,
  tenants,
  trainingModules,
  users,
  workAreas,
  devLoginAccounts
} from "./schema.js";
import {
  assessmentTemplatesSeed,
  auditEventsSeed,
  certificationRulesSeed,
  competenciesSeed,
  competencyMappingsSeed,
  complianceRecordsSeed,
  integrationConfigsSeed,
  issuedCertificatesSeed,
  jobRolesSeed,
  moduleQuestionsSeed,
  moduleSlidesSeed,
  notificationRecordsSeed,
  notificationRulesSeed,
  outboxEventsSeed,
  platformUsersSeed,
  reportRunsSeed,
  reviewersSeed,
  scheduledAssessmentsSeed,
  sitesSeed,
  teamsSeed,
  tenantSettingsSeed,
  tenantsSeed,
  trainingModulesSeed,
  usersSeed,
  workAreasSeed,
  devLoginAccountsSeed
} from "./seedPayload.js";

async function main() {
  const db = getDb();

  await db.insert(tenants).values(tenantsSeed).onConflictDoNothing();
  await db.insert(platformUsers).values(platformUsersSeed).onConflictDoNothing();
  await db.insert(teams).values(teamsSeed).onConflictDoNothing();
  await db.insert(jobRoles).values(jobRolesSeed).onConflictDoNothing();
  await db.insert(sites).values(sitesSeed).onConflictDoNothing();
  await db.insert(workAreas).values(workAreasSeed).onConflictDoNothing();
  await db.insert(users).values(usersSeed).onConflictDoNothing();
  await db.insert(competencies).values(competenciesSeed).onConflictDoNothing();
  await db.insert(certificationRules).values(certificationRulesSeed).onConflictDoNothing();
  await db.insert(competencyMappings).values(competencyMappingsSeed).onConflictDoNothing();
  await db.insert(complianceRecords).values(complianceRecordsSeed).onConflictDoNothing();
  await db.insert(trainingModules).values(trainingModulesSeed).onConflictDoNothing();
  await db.insert(moduleSlides).values(moduleSlidesSeed).onConflictDoNothing();
  await db.insert(moduleQuestions).values(moduleQuestionsSeed).onConflictDoNothing();
  await db.insert(assessmentTemplates).values(assessmentTemplatesSeed).onConflictDoNothing();
  await db.insert(scheduledAssessments).values(scheduledAssessmentsSeed).onConflictDoNothing();
  await db.insert(reviewers).values(reviewersSeed).onConflictDoNothing();
  await db.insert(issuedCertificates).values(issuedCertificatesSeed).onConflictDoNothing();
  await db.insert(reportRuns).values(reportRunsSeed).onConflictDoNothing();
  await db.insert(notificationRecords).values(notificationRecordsSeed).onConflictDoNothing();
  await db.insert(notificationRules).values(notificationRulesSeed).onConflictDoNothing();
  await db.insert(auditEvents).values(auditEventsSeed).onConflictDoNothing();
  await db.insert(tenantSettings).values(tenantSettingsSeed).onConflictDoNothing();
  await db.insert(integrationConfigs).values(integrationConfigsSeed).onConflictDoNothing();
  await db.insert(outboxEvents).values(outboxEventsSeed).onConflictDoNothing();
  for (const account of devLoginAccountsSeed) {
    await db
      .insert(devLoginAccounts)
      .values(account)
      .onConflictDoUpdate({
        target: devLoginAccounts.loginId,
        set: {
          password: account.password,
          displayName: account.displayName,
          role: account.role,
          tenantId: account.tenantId,
          userId: account.userId,
          workspacesJson: account.workspacesJson,
          defaultWorkspace: account.defaultWorkspace,
          defaultPage: account.defaultPage,
          enabled: account.enabled
        }
      });
  }

  console.log("Seed payload applied idempotently.");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
