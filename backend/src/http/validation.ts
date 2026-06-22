import { z } from "zod";
import { ServerResponse } from "http";
import { sendError } from "./responses.js";

export function validateBody<T extends z.ZodTypeAny>(
  res: ServerResponse,
  bodyText: string,
  schema: T
): z.infer<T> | null {
  try {
    const json = JSON.parse(bodyText || "{}");
    const result = schema.safeParse(json);
    if (!result.success) {
      const issues = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      sendError(res, "VALIDATION_ERROR", `Invalid input parameters: ${issues}`, 400);
      return null;
    }
    return result.data;
  } catch (err) {
    sendError(res, "INVALID_JSON", "Malformed JSON payload", 400);
    return null;
  }
}
