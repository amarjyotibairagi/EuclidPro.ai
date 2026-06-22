import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { slideRuntimes } from "../db/schema.js";

export type SlideRuntimeStatus = "GENERATING" | "PENDING_REVIEW" | "APPROVED" | "FAILED";
export type SlideRuntimeRow = typeof slideRuntimes.$inferSelect;
export type InsertSlideRuntimeData = Omit<typeof slideRuntimes.$inferInsert, "tenantId">;

export async function insertSlideRuntime(
    tenantId: string,
    data: InsertSlideRuntimeData
) {
    const db = getDb();
    const results = await db
        .insert(slideRuntimes)
        .values({ ...data, tenantId })
        .returning();
    return results[0];
}

export async function getSlideRuntimeById(tenantId: string, id: string) {
    const db = getDb();
    const results = await db
        .select()
        .from(slideRuntimes)
        .where(and(eq(slideRuntimes.tenantId, tenantId), eq(slideRuntimes.id, id)))
        .limit(1);
    return results[0] || null;
}

export async function getSlideRuntimeByBlueprintId(tenantId: string, slideBlueprintId: string) {
    const db = getDb();
    const results = await db
        .select()
        .from(slideRuntimes)
        .where(
            and(
                eq(slideRuntimes.tenantId, tenantId),
                eq(slideRuntimes.slideBlueprintId, slideBlueprintId)
            )
        )
        .orderBy(desc(slideRuntimes.createdAt))
        .limit(1);
    return results[0] || null;
}

export async function updateSlideRuntimeSlides(
    tenantId: string,
    id: string,
    slidesJson: string,
    status: SlideRuntimeStatus,
    updatedAt: string
) {
    const db = getDb();
    const results = await db
        .update(slideRuntimes)
        .set({
            slidesJson,
            status,
            failureMessage: null,
            updatedAt,
        })
        .where(and(eq(slideRuntimes.tenantId, tenantId), eq(slideRuntimes.id, id)))
        .returning();
    return results[0] || null;
}

export async function updateSlideRuntimeFailure(
    tenantId: string,
    id: string,
    failureMessage: string,
    updatedAt: string
) {
    const db = getDb();
    const results = await db
        .update(slideRuntimes)
        .set({
            status: "FAILED",
            failureMessage,
            updatedAt,
        })
        .where(and(eq(slideRuntimes.tenantId, tenantId), eq(slideRuntimes.id, id)))
        .returning();
    return results[0] || null;
}