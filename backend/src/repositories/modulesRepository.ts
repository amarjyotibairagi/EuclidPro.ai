import { getDb } from "../db/client.js";
import { trainingModules, moduleSlides, moduleQuestions } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

// Training Modules
export async function listModules(tenantId: string) {
  const db = getDb();
  return db.select().from(trainingModules).where(eq(trainingModules.tenantId, tenantId));
}

export async function createModule(tenantId: string, data: Omit<typeof trainingModules.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(trainingModules)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

export async function updateModule(tenantId: string, id: string, data: Partial<Omit<typeof trainingModules.$inferInsert, "tenantId" | "id">>) {
  const db = getDb();
  const results = await db
    .update(trainingModules)
    .set(data)
    .where(and(eq(trainingModules.tenantId, tenantId), eq(trainingModules.id, id)))
    .returning();
  return results[0] || null;
}

export async function deleteModule(tenantId: string, id: string) {
  const db = getDb();
  const results = await db
    .delete(trainingModules)
    .where(and(eq(trainingModules.tenantId, tenantId), eq(trainingModules.id, id)))
    .returning();
  return results[0] || null;
}

// Slides
export async function listSlides(tenantId: string, moduleId: string) {
  const db = getDb();
  return db
    .select()
    .from(moduleSlides)
    .where(and(eq(moduleSlides.tenantId, tenantId), eq(moduleSlides.moduleId, moduleId)));
}

export async function createSlide(tenantId: string, data: Omit<typeof moduleSlides.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(moduleSlides)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}

// Questions
export async function listQuestions(tenantId: string, moduleId: string) {
  const db = getDb();
  return db
    .select()
    .from(moduleQuestions)
    .where(and(eq(moduleQuestions.tenantId, tenantId), eq(moduleQuestions.moduleId, moduleId)));
}

export async function createQuestion(tenantId: string, data: Omit<typeof moduleQuestions.$inferInsert, "tenantId">) {
  const db = getDb();
  const results = await db
    .insert(moduleQuestions)
    .values({ ...data, tenantId })
    .returning();
  return results[0];
}
