import { getDb } from "../db/client.js";
import { tenants } from "../db/schema.js";
import { eq } from "drizzle-orm";

export async function listTenants() {
  const db = getDb();
  return db.select().from(tenants);
}

export async function getTenantById(id: string) {
  const db = getDb();
  const results = await db.select().from(tenants).where(eq(tenants.id, id)).limit(1);
  return results[0] || null;
}

export async function createTenant(data: typeof tenants.$inferInsert) {
  const db = getDb();
  const results = await db.insert(tenants).values(data).returning();
  return results[0];
}

export async function updateTenant(id: string, data: Partial<typeof tenants.$inferInsert>) {
  const db = getDb();
  const results = await db
    .update(tenants)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(tenants.id, id))
    .returning();
  return results[0] || null;
}
