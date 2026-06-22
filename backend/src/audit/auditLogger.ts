import { getDb } from "../db/client.js";
import { auditEvents } from "../db/schema.js";

export interface LogAuditOptions {
  tenantId: string | null;
  userId: string | null;
  actorName: string;
  action: string;
  details: string;
  category: "Compliance" | "Security" | "Training" | "Administrative";
  severity?: "Info" | "Warning" | "Critical";
}

export async function logAuditEvent(options: LogAuditOptions) {
  try {
    const db = getDb();
    const id = `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await db.insert(auditEvents).values({
      id,
      tenantId: options.tenantId,
      userId: options.userId,
      actorName: options.actorName,
      action: options.action,
      details: options.details,
      category: options.category,
      severity: options.severity || "Info",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Failed to log audit event:", err);
  }
}
