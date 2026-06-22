import type { z } from "zod/v3";
import { zodToJsonSchema } from "zod-to-json-schema";

function stripUnsupported(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripUnsupported);
  }
  if (!value || typeof value !== "object") {
    return value;
  }
  const input = value as Record<string, unknown>;
  const output: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(input)) {
    if (key === "$schema" || key === "definitions" || key === "$ref") continue;
    output[key] = stripUnsupported(child);
  }
  return output;
}

export function toResponseSchema(schema: z.ZodTypeAny, name: string): Record<string, unknown> {
  const raw = zodToJsonSchema(schema, name) as Record<string, unknown>;
  const definitions = raw.definitions as Record<string, unknown> | undefined;
  const root = definitions?.[name] || raw;
  return stripUnsupported(root) as Record<string, unknown>;
}
