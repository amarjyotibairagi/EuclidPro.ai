import { getDb } from "../db/client.js";
import { reportRuns } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

export async function listReports(tenantId: string) {
  const db = getDb();
  return db.select().from(reportRuns).where(eq(reportRuns.tenantId, tenantId));
}

export async function createReportRun(tenantId: string, data: Omit<typeof reportRuns.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(reportRuns)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function deleteReportRun(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(reportRuns)
    .where(and(eq(reportRuns.tenantId, tenantId), eq(reportRuns.id, id)))
    .returning();
  return results[0] || null;
}
