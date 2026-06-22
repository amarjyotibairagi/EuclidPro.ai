import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { moduleBlueprints } from "../db/schema.js";

export async function createModuleBlueprint(
  tenantId: string,
  data: Omit<typeof moduleBlueprints.$inferInsert, "tenantId">
) {
  const db = getDb();
  const results = await db
    .insert(moduleBlueprints)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function getModuleBlueprint(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .select()
    .from(moduleBlueprints)
    .where(and(eq(moduleBlueprints.tenantId, tenantId), eq(moduleBlueprints.id, id)))
    .limit(1);
  return results[0] || null;
}

export async function listModuleBlueprints(tenantId: string) {
  const db = getDb();
  return db
    .select()
    .from(moduleBlueprints)
    .where(eq(moduleBlueprints.tenantId, tenantId))
    .orderBy(desc(moduleBlueprints.createdAt));
}
