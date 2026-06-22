import { getDb } from "../db/client.js";
import { notificationRecords, notificationRules } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Notification Records
export async function listNotifications(tenantId: string, userId?: string) {
  const db = getDb();
  if (userId) {
    return db
      .select()
      .from(notificationRecords)
      .where(and(eq(notificationRecords.tenantId, tenantId), eq(notificationRecords.userId, userId)));
  }
  return db.select().from(notificationRecords).where(eq(notificationRecords.tenantId, tenantId));
}

export async function createNotification(tenantId: string, data: Omit<typeof notificationRecords.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(notificationRecords)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateNotificationStatus(tenantId: string, id: string, status: typeof notificationRecords.$inferInsert.status) {
  const db = getDb();
  const results = await db
    .update(notificationRecords)
    .set({ status })
    .where(and(eq(notificationRecords.tenantId, tenantId), eq(notificationRecords.id, id)))
    .returning();
  return results[0] || null;
}

export async function markAllNotificationsRead(tenantId: string, userId: string) {
  const db = getDb();
  const results = await db
    .update(notificationRecords)
    .set({ status: "Read" })
    .where(and(eq(notificationRecords.tenantId, tenantId), eq(notificationRecords.userId, userId), eq(notificationRecords.status, "Unread")))
    .returning();
  return results;
}

// Notification Rules
export async function listNotificationRules(tenantId: string) {
  const db = getDb();
  return db.select().from(notificationRules).where(eq(notificationRules.tenantId, tenantId));
}

export async function createNotificationRule(tenantId: string, data: Omit<typeof notificationRules.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(notificationRules)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateNotificationRule(tenantId: string, id: string, data: Partial<Omit<typeof notificationRules.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(notificationRules)
    .set(data)
    .where(and(eq(notificationRules.tenantId, tenantId), eq(notificationRules.id, id)))
    .returning();
  return results[0] || null;
}
export async function toggleNotificationRule(tenantId: string, id: string) {
  const db = getDb();
  const existing = await db
    .select()
    .from(notificationRules)
    .where(and(eq(notificationRules.tenantId, tenantId), eq(notificationRules.id, id)))
    .limit(1);

  if (existing.length === 0) return null;
  return updateNotificationRule(tenantId, id, { enabled: !existing[0].enabled });
}
