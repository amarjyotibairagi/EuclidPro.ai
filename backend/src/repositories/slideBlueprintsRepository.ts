import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { outboxEvents, slideBlueprints } from "../db/schema.js";

export type SlideBlueprintStatus =
  | "GENERATING"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "FAILED";

export type SlideBlueprintRow = typeof slideBlueprints.$inferSelect;
export type InsertSlideBlueprintData = Omit<typeof slideBlueprints.$inferInsert, "tenantId">;

export async function insertSlideBlueprint(
  tenantId: string,
  data: InsertSlideBlueprintData
) {
  const db = getDb();
  const results = await db
    .insert(slideBlueprints)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function getSlideBlueprintById(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .select()
    .from(slideBlueprints)
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .limit(1);
  return results[0] || null;
}

export async function listSlideBlueprintsByModuleBlueprint(
  tenantId: string,
  moduleBlueprintId: string
) {
  const db = getDb();
  return db
    .select()
    .from(slideBlueprints)
    .where(
      and(
        eq(slideBlueprints.tenantId, tenantId),
        eq(slideBlueprints.moduleBlueprintId, moduleBlueprintId)
      )
    )
    .orderBy(desc(slideBlueprints.createdAt));
}

export async function updateSlideBlueprintStatus(
  tenantId: string,
  id: string,
  status: SlideBlueprintStatus,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({ status, updatedAt })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function updateSlideBlueprintSlides(
  tenantId: string,
  id: string,
  slidesJson: string,
  totalSlideCount: number,
  updatedAt: string,
  failureMessage: string | null = null
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      slidesJson,
      totalSlideCount,
      status: "PENDING_REVIEW",
      failureMessage,
      updatedAt,
    })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function updateSlideBlueprintForRegeneration(
  tenantId: string,
  id: string,
  generationCount: number,
  slidesJson: string | null,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      status: "GENERATING",
      slidesJson,
      totalSlideCount: null,
      failureMessage: null,
      generationCount,
      updatedAt,
    })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function updateSlideBlueprintPartialSlides(
  tenantId: string,
  id: string,
  slidesJson: string,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      slidesJson,
      updatedAt,
    })
    .where(
      and(
        eq(slideBlueprints.tenantId, tenantId),
        eq(slideBlueprints.id, id),
        eq(slideBlueprints.status, "GENERATING")
      )
    )
    .returning();
  return results[0] || null;
}

export async function updateSlideBlueprintFailure(
  tenantId: string,
  id: string,
  failureMessage: string,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      status: "FAILED",
      failureMessage,
      updatedAt,
    })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function updateSlideBlueprintRejection(
  tenantId: string,
  id: string,
  rejectionNotes: string,
  generationCount: number,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      rejectionNotes,
      generationCount,
      status: "GENERATING",
      slidesJson: null,
      totalSlideCount: null,
      failureMessage: null,
      updatedAt,
    })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function approveSlideBlueprint(
  tenantId: string,
  id: string,
  slidesJson: string,
  totalSlideCount: number,
  updatedAt: string
) {
  const db = getDb();
  const results = await db
    .update(slideBlueprints)
    .set({
      status: "APPROVED",
      slidesJson,
      totalSlideCount,
      updatedAt,
    })
    .where(and(eq(slideBlueprints.tenantId, tenantId), eq(slideBlueprints.id, id)))
    .returning();
  return results[0] || null;
}

export async function insertOutboxEvent(data: typeof outboxEvents.$inferInsert) {
  const db = getDb();
  const results = await db
    .insert(outboxEvents)
    .values(data)
    .returning();
  return results[0];
}
