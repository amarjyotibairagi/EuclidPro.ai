import { getDb } from "../db/client.js";
import { tenantSettings, integrationConfigs } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Tenant Settings
export async function getSettings(tenantId: string) {
  const db = getDb();
  const results = await db.select().from(tenantSettings).where(eq(tenantSettings.tenantId, tenantId)).limit(1);
  return results[0] || null;
}

export async function updateSettings(tenantId: string, data: Partial<Omit<typeof tenantSettings.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const existing = await getSettings(tenantId);

  if (existing) {
    const results = await db
      .update(tenantSettings)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(tenantSettings.tenantId, tenantId))
      .returning();
    return results[0];
  } else {
    // Generate default settings if missing
    const results = await db
      .insert(tenantSettings)
      .values({
        id: `set_${tenantId}`,
        tenantId,
        organizationName: data.organizationName || "Euclid Org",
        contactEmail: data.contactEmail || "admin@euclidpro.com",
        sessionTimeoutMinutes: data.sessionTimeoutMinutes ?? 30,
        requireMfa: data.requireMfa ?? false,
        passwordComplexity: data.passwordComplexity || "Medium",
        allowedIpRanges: data.allowedIpRanges || "",
        updatedAt: new Date().toISOString(),
      })
      .returning();
    return results[0];
  }
}

// Integration Configs
export async function listIntegrations(tenantId: string) {
  const db = getDb();
  return db.select().from(integrationConfigs).where(eq(integrationConfigs.tenantId, tenantId));
}

export async function updateIntegration(tenantId: string, id: string, data: Partial<Omit<typeof integrationConfigs.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(integrationConfigs)
    .set(data)
    .where(and(eq(integrationConfigs.tenantId, tenantId), eq(integrationConfigs.id, id)))
    .returning();
  return results[0] || null;
}
export async function createIntegration(tenantId: string, data: Omit<typeof integrationConfigs.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(integrationConfigs)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}
