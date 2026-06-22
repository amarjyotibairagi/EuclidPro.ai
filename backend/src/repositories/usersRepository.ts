import { getDb } from "../db/client.js";
import { users } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

export async function listUsers(tenantId: string) {
  const db = getDb();
  return db.select().from(users).where(eq(users.tenantId, tenantId));
}

export async function getUserById(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .select()
    .from(users)
    .where(and(eq(users.tenantId, tenantId), eq(users.id, id)))
    .limit(1);
  return results[0] || null;
}

export async function createUser(tenantId: string, data: Omit<typeof users.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(users)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateUser(
  tenantId: string,
  id: string,
  data: Partial<Omit<typeof users.$inferInsert, "tenantId" | "id">>
) {
  const db = getDb();
  const results = await db
    .update(users)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(and(eq(users.tenantId, tenantId), eq(users.id, id)))
    .returning();
  return results[0] || null;
}

export async function deactivateUser(tenantId: string, id: string) {
  return updateUser(tenantId, id, { status: "Deactivated" });
}
export async function activateUser(tenantId: string, id: string) {
  return updateUser(tenantId, id, { status: "Active" });
}
