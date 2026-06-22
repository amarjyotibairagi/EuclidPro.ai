import { getDb } from "../db/client.js";
import { competencies, certificationRules, competencyMappings, complianceRecords } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Competencies
export async function listCompetencies(tenantId: string) {
  const db = getDb();
  return db.select().from(competencies).where(eq(competencies.tenantId, tenantId));
}

export async function createCompetency(tenantId: string, data: Omit<typeof competencies.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(competencies)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateCompetency(tenantId: string, id: string, data: Partial<Omit<typeof competencies.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(competencies)
    .set(data)
    .where(and(eq(competencies.tenantId, tenantId), eq(competencies.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteCompetency(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(competencies)
    .where(and(eq(competencies.tenantId, tenantId), eq(competencies.id, id)))
    .returning();
  return results[0] || null;
}

// Certification Rules
export async function listRules(tenantId: string) {
  const db = getDb();
  return db.select().from(certificationRules).where(eq(certificationRules.tenantId, tenantId));
}

export async function createRule(tenantId: string, data: Omit<typeof certificationRules.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(certificationRules)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateRule(tenantId: string, id: string, data: Partial<Omit<typeof certificationRules.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(certificationRules)
    .set(data)
    .where(and(eq(certificationRules.tenantId, tenantId), eq(certificationRules.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteRule(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(certificationRules)
    .where(and(eq(certificationRules.tenantId, tenantId), eq(certificationRules.id, id)))
    .returning();
  return results[0] || null;
}

// Competency Mappings
export async function listMappings(tenantId: string) {
  const db = getDb();
  return db.select().from(competencyMappings).where(eq(competencyMappings.tenantId, tenantId));
}

export async function createMapping(tenantId: string, data: Omit<typeof competencyMappings.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(competencyMappings)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateMapping(tenantId: string, id: string, data: Partial<Omit<typeof competencyMappings.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(competencyMappings)
    .set(data)
    .where(and(eq(competencyMappings.tenantId, tenantId), eq(competencyMappings.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteMapping(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(competencyMappings)
    .where(and(eq(competencyMappings.tenantId, tenantId), eq(competencyMappings.id, id)))
    .returning();
  return results[0] || null;
}

// Compliance Records
export async function listComplianceRecords(tenantId: string) {
  const db = getDb();
  return db.select().from(complianceRecords).where(eq(complianceRecords.tenantId, tenantId));
}

export async function updateComplianceRecord(tenantId: string, data: Omit<typeof complianceRecords.$inferInsert, "tenantId">) {
  const db = getDb();
  const existing = await db
    .select()
    .from(complianceRecords)
    .where(
      and(
        eq(complianceRecords.tenantId, tenantId),
        eq(complianceRecords.userId, data.userId),
        eq(complianceRecords.competencyId, data.competencyId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    const results = await db
      .update(complianceRecords)
      .set(data)
      .where(
        and(
          eq(complianceRecords.tenantId, tenantId),
          eq(complianceRecords.userId, data.userId),
          eq(complianceRecords.competencyId, data.competencyId)
        )
      )
      .returning();
    return results[0];
  } else {
    const results = await db
      .insert(complianceRecords)
      .values({ ...data, tenantId })
      .returning();
    return results[0];
  }
}
