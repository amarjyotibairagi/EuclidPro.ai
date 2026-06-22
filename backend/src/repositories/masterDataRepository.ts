import { getDb } from "../db/client.js";
import { teams, jobRoles, sites, workAreas } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Teams
export async function listTeams(tenantId: string) {
  const db = getDb();
  return db.select().from(teams).where(eq(teams.tenantId, tenantId));
}

export async function createTeam(tenantId: string, data: Omit<typeof teams.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(teams)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateTeam(tenantId: string, id: string, data: Partial<Omit<typeof teams.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(teams)
    .set(data)
    .where(and(eq(teams.tenantId, tenantId), eq(teams.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteTeam(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(teams)
    .where(and(eq(teams.tenantId, tenantId), eq(teams.id, id)))
    .returning();
  return results[0] || null;
}

// Job Roles
export async function listJobRoles(tenantId: string) {
  const db = getDb();
  return db.select().from(jobRoles).where(eq(jobRoles.tenantId, tenantId));
}

export async function createJobRole(tenantId: string, data: Omit<typeof jobRoles.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(jobRoles)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateJobRole(tenantId: string, id: string, data: Partial<Omit<typeof jobRoles.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(jobRoles)
    .set(data)
    .where(and(eq(jobRoles.tenantId, tenantId), eq(jobRoles.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteJobRole(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(jobRoles)
    .where(and(eq(jobRoles.tenantId, tenantId), eq(jobRoles.id, id)))
    .returning();
  return results[0] || null;
}

// Sites
export async function listSites(tenantId: string) {
  const db = getDb();
  return db.select().from(sites).where(eq(sites.tenantId, tenantId));
}

export async function createSite(tenantId: string, data: Omit<typeof sites.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(sites)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateSite(tenantId: string, id: string, data: Partial<Omit<typeof sites.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(sites)
    .set(data)
    .where(and(eq(sites.tenantId, tenantId), eq(sites.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteSite(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(sites)
    .where(and(eq(sites.tenantId, tenantId), eq(sites.id, id)))
    .returning();
  return results[0] || null;
}

// Work Areas
export async function listWorkAreas(tenantId: string) {
  const db = getDb();
  return db.select().from(workAreas).where(eq(workAreas.tenantId, tenantId));
}

export async function createWorkArea(tenantId: string, data: Omit<typeof workAreas.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(workAreas)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateWorkArea(tenantId: string, id: string, data: Partial<Omit<typeof workAreas.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(workAreas)
    .set(data)
    .where(and(eq(workAreas.tenantId, tenantId), eq(workAreas.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteWorkArea(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(workAreas)
    .where(and(eq(workAreas.tenantId, tenantId), eq(workAreas.id, id)))
    .returning();
  return results[0] || null;
}
