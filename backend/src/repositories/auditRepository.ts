import { getDb } from "../db/client.js";
import { auditEvents } from "../db/schema.js";
import { eq } from "drizzle-orm";

export async function listAuditEvents(tenantId: string | null) {
  const db = getDb();
  if (tenantId) {
    return db.select().from(auditEvents).where(eq(auditEvents.tenantId, tenantId));
  }
  return db.select().from(auditEvents);
}

export async function createAuditEvent(tenantId: string | null, data: Omit<typeof auditEvents.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(auditEvents)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}
