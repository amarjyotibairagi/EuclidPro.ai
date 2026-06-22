import { getDb } from "../db/client.js";
import { assessmentTemplates, scheduledAssessments, reviewers } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Templates
export async function listAssessmentTemplates(tenantId: string) {
  const db = getDb();
  return db.select().from(assessmentTemplates).where(eq(assessmentTemplates.tenantId, tenantId));
}

export async function createAssessmentTemplate(tenantId: string, data: Omit<typeof assessmentTemplates.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(assessmentTemplates)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

// Scheduled Assessments
export async function listScheduledAssessments(tenantId: string) {
  const db = getDb();
  return db.select().from(scheduledAssessments).where(eq(scheduledAssessments.tenantId, tenantId));
}

export async function createScheduledAssessment(tenantId: string, data: Omit<typeof scheduledAssessments.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(scheduledAssessments)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateScheduledAssessment(tenantId: string, id: string, data: Partial<Omit<typeof scheduledAssessments.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(scheduledAssessments)
    .set(data)
    .where(and(eq(scheduledAssessments.tenantId, tenantId), eq(scheduledAssessments.id, id)))
    .returning();
  return results[0] || null;
}

// Reviewers
export async function listReviewers(tenantId: string) {
  const db = getDb();
  return db.select().from(reviewers).where(eq(reviewers.tenantId, tenantId));
}

export async function createReviewer(tenantId: string, data: Omit<typeof reviewers.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(reviewers)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateReviewer(tenantId: string, id: string, data: Partial<Omit<typeof reviewers.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(reviewers)
    .set(data)
    .where(and(eq(reviewers.tenantId, tenantId), eq(reviewers.id, id)))
    .returning();
  return results[0] || null;
}
