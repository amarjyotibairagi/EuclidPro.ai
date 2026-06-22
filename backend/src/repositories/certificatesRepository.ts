import { getDb } from "../db/client.js";
import { issuedCertificates } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

export async function listCertificates(tenantId: string) {
  const db = getDb();
  return db.select().from(issuedCertificates).where(eq(issuedCertificates.tenantId, tenantId));
}

export async function getCertificateById(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .select()
    .from(issuedCertificates)
    .where(and(eq(issuedCertificates.tenantId, tenantId), eq(issuedCertificates.id, id)))
    .limit(1);
  return results[0] || null;
}

export async function createCertificate(tenantId: string, data: Omit<typeof issuedCertificates.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(issuedCertificates)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateCertificate(tenantId: string, id: string, data: Partial<Omit<typeof issuedCertificates.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(issuedCertificates)
    .set(data)
    .where(and(eq(issuedCertificates.tenantId, tenantId), eq(issuedCertificates.id, id)))
    .returning();
  return results[0] || null;
}
