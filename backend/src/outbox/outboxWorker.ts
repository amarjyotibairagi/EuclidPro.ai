import { getDb } from "../db/client.js";
import { outboxEvents } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { fileURLToPath } from "url";

export async function processPendingOutboxEvents(limit = 10): Promise<number> {
  const db = getDb();
  try {
    const pending = await db
      .select()
      .from(outboxEvents)
      .where(eq(outboxEvents.status, "Pending"))
      .limit(limit);

    console.log(`[Outbox Worker] Found ${pending.length} pending events to process.`);

    for (const event of pending) {
      try {
        console.log(`[Outbox Worker] Processing event ${event.id} (${event.eventType})...`);
        
        await db
          .update(outboxEvents)
          .set({
            status: "Processed",
            processedAt: new Date().toISOString()
          })
          .where(eq(outboxEvents.id, event.id));
      } catch (err: any) {
        console.error(`[Outbox Worker] Failed processing event ${event.id}:`, err);
        await db
          .update(outboxEvents)
          .set({
            status: "Failed",
            processedAt: new Date().toISOString()
          })
          .where(eq(outboxEvents.id, event.id));
      }
    }

    return pending.length;
  } catch (err) {
    console.error("[Outbox Worker] Error selecting pending events:", err);
    return 0;
  }
}

// Auto-run if executed directly as a script
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  console.log("[Outbox Worker] Starting manual outbox event sweep...");
  processPendingOutboxEvents()
    .then((count) => {
      console.log(`[Outbox Worker] Sweep completed. Processed ${count} events.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("[Outbox Worker] Sweep failed:", err);
      process.exit(1);
    });
}
